import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { authOptions } = await import("@/lib/auth");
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

    if (user.role !== "TEACHER") {
      return NextResponse.json(
        { error: "Only teachers can delete lectures" },
        { status: 403 }
      );
    }

    const lecture = await prisma.lecture.findUnique({
      where: { id },
      select: { id: true, teacherId: true }
    });

    if (!lecture) {
      return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
    }

    if (lecture.teacherId !== user.id) {
      return NextResponse.json({ error: "Not authorized to delete this lecture" }, { status: 403 });
    }

    const deletedReviews = await prisma.review.deleteMany({ where: { lectureId: id } });
    const deletedComments = await prisma.comment.deleteMany({ where: { lectureId: id } });
    await prisma.lecture.delete({ where: { id } });

    return NextResponse.json({ ok: true, deleted: { comments: deletedComments.count, reviews: deletedReviews.count } });
  } catch (error) {
    console.error("Error deleting lecture:", error);
    return NextResponse.json({ error: "Failed to delete lecture" }, { status: 500 });
  }
}
