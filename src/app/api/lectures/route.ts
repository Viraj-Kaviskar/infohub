import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const lectureSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  videoUrl: z.string().optional(),
  thumbnail: z.string().optional(),
  courseId: z.string().optional(),
  order: z.number().int().optional()
});

export async function GET() {
  try {
    const lectures = await prisma.lecture.findMany({
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        course: {
          select: {
            id: true,
            title: true,
            description: true
          }
        },
        videos: {
          orderBy: {
            order: "asc"
          }
        },
        _count: {
          select: {
            comments: true,
            reviews: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Transform the data to include videoUrl from videos or use lecture's videoUrl
    const transformedLectures = lectures.map(lecture => {
      // If lecture has videos, use the first video's filePath
      if (lecture.videos && lecture.videos.length > 0) {
        return {
          ...lecture,
          videoUrl: lecture.videos[0].filePath || lecture.videoUrl
        };
      }
      // Otherwise use the lecture's videoUrl
      return lecture;
    });

    return NextResponse.json(transformedLectures);
  } catch (error) {
    console.error("Error fetching lectures:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch lectures";
    return NextResponse.json(
      { error: "Failed to fetch lectures", message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { authOptions } = await import("@/lib/auth");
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

    if (user.role !== "TEACHER") {
      return NextResponse.json(
        { error: "Only teachers can create lectures" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, videoUrl, thumbnail, courseId, order } = lectureSchema.parse(body);
    // Validate title
    if (!title || title.trim() === "" || title.toLowerCase() === "videoplayback") {
      return NextResponse.json(
        { error: "Valid title is required" },
        { status: 400 }
      );
    }

    // If courseId is provided, ensure the course exists and belongs to the teacher
    if (courseId) {
      const course = await prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, teacherId: true }
      });

      if (!course) {
        return NextResponse.json({ error: "Course not found" }, { status: 404 });
      }

      if (course.teacherId !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const lecture = await prisma.lecture.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        videoUrl: videoUrl?.trim() || "",
        thumbnail: thumbnail || undefined,
        teacherId: user.id,
        courseId: courseId || undefined,
        order: order || undefined
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json(lecture, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating lecture:", error);
    const message = error instanceof Error ? error.message : "Failed to create lecture";
    return NextResponse.json(
      { error: "Failed to create lecture", message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const { authOptions } = await import("@/lib/auth");
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "TEACHER") {
      return NextResponse.json(
        { error: "Only teachers can delete lectures" },
        { status: 403 }
      );
    }

    // Delete child records first to satisfy FK constraints
    const deletedReviews = await prisma.review.deleteMany({});
    const deletedComments = await prisma.comment.deleteMany({});
    const deletedLectures = await prisma.lecture.deleteMany({});

    return NextResponse.json({
      deleted: {
        lectures: deletedLectures.count,
        comments: deletedComments.count,
        reviews: deletedReviews.count
      }
    });
  } catch (error) {
    console.error("Error deleting all lectures:", error);
    const message = error instanceof Error ? error.message : "Failed to delete lectures";
    return NextResponse.json(
      { error: "Failed to delete lectures", message },
      { status: 500 }
    );
  }
}
