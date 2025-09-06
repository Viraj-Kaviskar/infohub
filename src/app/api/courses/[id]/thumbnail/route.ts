import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Resolve user and course
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Parse multipart
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "image/jpeg") {
      return NextResponse.json({ error: "Only JPG images are allowed" }, { status: 400 });
    }

    // Save under public/uploads/thumbnails/courses/
    const dir = join(process.cwd(), "public", "uploads", "thumbnails", "courses", id);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filename = `${Date.now()}_course.jpg`;
    const relPath = `/uploads/thumbnails/courses/${id}/${filename}`;
    const absPath = join(dir, filename);
    await writeFile(absPath, buffer);

    const updated = await prisma.course.update({
      where: { id },
      data: { thumbnail: relPath },
      select: { id: true, thumbnail: true }
    });

    return NextResponse.json({ message: "Thumbnail uploaded", course: updated }, { status: 200 });
  } catch (error) {
    console.error("Course thumbnail upload error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


