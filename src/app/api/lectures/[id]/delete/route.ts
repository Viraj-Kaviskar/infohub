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
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find user by email to ensure we have the correct ID (consistent with other API routes)
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Only teachers and admins can delete lectures
    if (user.role !== "TEACHER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    // Find the lecture
    const lecture = await prisma.lecture.findUnique({
      where: { id },
      include: {
        teacher: true,
        course: true,
        videos: true,
        comments: true,
        reviews: true
      }
    });

    if (!lecture) {
      return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
    }

    // Only the lecture owner (teacher) or admin can delete it
    if (user.role === "TEACHER" && lecture.teacherId !== user.id) {
      return NextResponse.json({ error: "You can only delete your own lectures" }, { status: 403 });
    }

    // Delete associated data in the correct order (due to foreign key constraints)
    // 1. Delete video progress records
    const videoIds = lecture.videos.map(video => video.id);
    if (videoIds.length > 0) {
      await prisma.videoProgress.deleteMany({
        where: { videoId: { in: videoIds } }
      });
    }

    // 2. Delete comments and reviews
    await prisma.comment.deleteMany({
      where: { lectureId: id }
    });
    await prisma.review.deleteMany({
      where: { lectureId: id }
    });

    // 3. Delete videos
    if (videoIds.length > 0) {
      await prisma.video.deleteMany({
        where: { id: { in: videoIds } }
      });
    }

    // 4. Finally, delete the lecture
    await prisma.lecture.delete({
      where: { id }
    });

    return NextResponse.json({
      message: "Lecture deleted successfully",
      deletedLecture: {
        id: lecture.id,
        title: lecture.title,
        courseTitle: lecture.course?.title,
        videosCount: lecture.videos.length,
        commentsCount: lecture.comments.length,
        reviewsCount: lecture.reviews.length
      }
    });
  } catch (error) {
    console.error("Lecture deletion error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
