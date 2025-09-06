import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only teachers and admins can delete courses
    if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Find the course
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        teacher: true,
        lectures: {
          include: {
            videos: true
          }
        },
        enrollments: true
      }
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Only the course owner (teacher) or admin can delete it
    if (session.user.role === "TEACHER" && course.teacherId !== session.user.id) {
      return NextResponse.json({ error: "You can only delete your own courses" }, { status: 403 });
    }

    // Delete associated data in the correct order (due to foreign key constraints)
    // 1. Delete video progress records
    const videoIds = course.lectures.flatMap(lecture => lecture.videos.map(video => video.id));
    if (videoIds.length > 0) {
      await prisma.videoProgress.deleteMany({
        where: { videoId: { in: videoIds } }
      });
    }

    // 2. Delete comments and reviews for lectures
    const lectureIds = course.lectures.map(lecture => lecture.id);
    if (lectureIds.length > 0) {
      await prisma.comment.deleteMany({
        where: { lectureId: { in: lectureIds } }
      });
      await prisma.review.deleteMany({
        where: { lectureId: { in: lectureIds } }
      });
    }

    // 3. Delete videos
    if (videoIds.length > 0) {
      await prisma.video.deleteMany({
        where: { id: { in: videoIds } }
      });
    }

    // 4. Delete lectures
    if (lectureIds.length > 0) {
      await prisma.lecture.deleteMany({
        where: { id: { in: lectureIds } }
      });
    }

    // 5. Delete enrollments
    await prisma.enrollment.deleteMany({
      where: { courseId: id }
    });

    // 6. Finally, delete the course
    await prisma.course.delete({
      where: { id }
    });

    return NextResponse.json({
      message: "Course deleted successfully",
      deletedCourse: {
        id: course.id,
        title: course.title,
        lecturesCount: course.lectures.length,
        enrollmentsCount: course.enrollments.length
      }
    });
  } catch (error) {
    console.error("Course deletion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
