import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find user by email to ensure we have the correct ID (consistent with course creation)
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Only teachers can assign videos
    if (user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { courseId } = body;

    // Verify the video belongs to the teacher
    const video = await prisma.video.findFirst({
      where: {
        id,
        teacherId: user.id,
      },
      include: {
        lecture: true,
      },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // If courseId is null, remove the video from any course
    if (!courseId) {
      if (video.lecture) {
        // Delete the lecture and keep the video
        await prisma.lecture.delete({
          where: {
            id: video.lecture.id,
          },
        });
      }
      
      return NextResponse.json({ 
        message: "Video removed from course",
        video: {
          ...video,
          courseId: null,
        }
      });
    }

    // Verify the course belongs to the teacher
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        teacherId: user.id,
      },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // If video already has a lecture, update it
    if (video.lecture) {
      await prisma.lecture.update({
        where: {
          id: video.lecture.id,
        },
        data: {
          courseId,
        },
      });
    } else {
      // Create a new lecture for the video
      await prisma.lecture.create({
        data: {
          title: video.title,
          description: video.description || "",
          videoUrl: video.filePath,
          thumbnail: video.thumbnail || "",
          courseId,
          teacherId: user.id,
        },
      });
    }

    return NextResponse.json({ 
      message: "Video assigned to course successfully",
      video: {
        ...video,
        courseId,
      }
    });
  } catch (error) {
    console.error("Error assigning video to course:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


