import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { open, stat } from "fs/promises";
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

    // Check if file exists
    const filePath = join(process.cwd(), 'public', video.filePath);
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: "Video file not found" }, { status: 404 });
    }

    // Get file stats
    const stats = await stat(filePath);
    const fileSize = stats.size;

    // Parse range header for video streaming
    const range = request.headers.get('range');
    
    if (range) {
      // Parse range header
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;

      // Read file chunk using proper Node.js file reading
      const fileHandle = await open(filePath, 'r');
      const buffer = Buffer.alloc(chunksize);
      await fileHandle.read(buffer, 0, chunksize, start);
      await fileHandle.close();
      
      // Set response headers for streaming
      const headers = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize.toString(),
        'Content-Type': video.mimeType || 'video/mp4',
        'Cache-Control': 'no-cache'
      };

      return new NextResponse(buffer, {
        status: 206,
        headers
      });
    } else {
      // Return entire file using proper Node.js file reading
      const fileHandle = await open(filePath, 'r');
      const buffer = Buffer.alloc(fileSize);
      await fileHandle.read(buffer, 0, fileSize, 0);
      await fileHandle.close();
      
      const headers = {
        'Content-Length': fileSize.toString(),
        'Content-Type': video.mimeType || 'video/mp4',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000'
      };

      return new NextResponse(buffer, {
        status: 200,
        headers
      });
    }

  } catch (error) {
    console.error("Video streaming error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
