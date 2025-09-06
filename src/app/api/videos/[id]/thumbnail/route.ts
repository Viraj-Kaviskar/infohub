import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readFile } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;

    // Find the video
    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        lecture: {
          include: {
            course: true
          }
        }
      }
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Check if user has access to this video
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });

      if (user) {
        // Teacher can access their own videos
        if (user.role === "TEACHER" && video.teacherId === user.id) {
          // Allow access
        }
        // Student can access if enrolled in the course
        else if (user.role === "STUDENT" && video.lecture?.course) {
          const enrollment = await prisma.enrollment.findUnique({
            where: {
              userId_courseId: {
                userId: user.id,
                courseId: video.lecture.course.id
              }
            }
          });
          if (!enrollment) {
            return NextResponse.json({ error: "Access denied" }, { status: 403 });
          }
        }
        // Admin can access all videos
        else if (user.role !== "ADMIN") {
          return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }
      }
    } else {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    // Check if thumbnail exists
    if (!video.thumbnail) {
      return NextResponse.json({ error: "Thumbnail not found" }, { status: 404 });
    }

    const thumbnailPath = join(process.cwd(), 'public', video.thumbnail);
    if (!existsSync(thumbnailPath)) {
      // Return a default thumbnail or generate one
      return NextResponse.json({ error: "Thumbnail file not found" }, { status: 404 });
    }

    // Read and return thumbnail
    const thumbnailBuffer = await readFile(thumbnailPath);
    
    return new NextResponse(thumbnailBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000'
      }
    });

  } catch (error) {
    console.error("Thumbnail serving error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
