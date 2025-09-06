import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET /api/progress - Get progress for a user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Find user by email to ensure we have the correct ID (consistent with course creation)
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    const where: { userId: string; video?: { lecture: { courseId: string } } } = { userId: user.id };
    
    if (courseId) {
      where.video = {
        lecture: {
          courseId,
        },
      };
    }

    const progress = await prisma.videoProgress.findMany({
      where,
      include: {
        video: {
          include: {
            lecture: {
              include: {
                course: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        video: {
          lecture: {
            order: "asc",
          },
        },
      },
    });

    return NextResponse.json(progress);
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json(
      { error: "Failed to fetch progress" },
      { status: 500 }
    );
  }
}

// POST /api/progress - Update video progress
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Find user by email to ensure we have the correct ID (consistent with course creation)
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json();
    const { videoId, isWatched, progress, lastPosition } = body;

    if (!videoId) {
      return NextResponse.json(
        { error: "Video ID is required" },
        { status: 400 }
      );
    }

    // Check if user is enrolled in the course
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: {
        lecture: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: { userId: user.id },
                },
              },
            },
          },
        },
      },
    });

    if (!video) {
      return NextResponse.json(
        { error: "Video not found" },
        { status: 404 }
      );
    }

    if (video.lecture?.course && video.lecture.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: "Must be enrolled in course to track progress" },
        { status: 500 }
      );
    }

    const videoProgress = await prisma.videoProgress.upsert({
      where: {
        userId_videoId: {
          userId: user.id,
          videoId,
        },
      },
      update: {
        isWatched: isWatched !== undefined ? isWatched : undefined,
        progress: progress !== undefined ? progress : undefined,
        lastPosition: lastPosition !== undefined ? lastPosition : undefined,
        watchedAt: isWatched ? new Date() : undefined,
      },
      create: {
        userId: user.id,
        videoId,
        isWatched: isWatched || false,
        progress: progress || 0.0,
        lastPosition: lastPosition || 0.0,
        watchedAt: isWatched ? new Date() : undefined,
      },
    });

    return NextResponse.json(videoProgress);
  } catch (error) {
    console.error("Error updating progress:", error);
    return NextResponse.json(
      { error: "Failed to update progress" },
      { status: 500 }
    );
  }
}
