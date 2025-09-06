import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Test database connection
    const courseCount = await prisma.course.count();
    const lectureCount = await prisma.lecture.count();
    const videoCount = await prisma.video.count();
    const userCount = await prisma.user.count();

    return NextResponse.json({
      status: "OK",
      database: "Connected",
      counts: {
        courses: courseCount,
        lectures: lectureCount,
        videos: videoCount,
        users: userCount
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Test endpoint error:", error);
    return NextResponse.json(
      { 
        status: "ERROR",
        database: "Disconnected",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
