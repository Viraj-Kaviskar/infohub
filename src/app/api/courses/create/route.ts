import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only teachers can create courses
    if (session.user.role !== "TEACHER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    console.log("Creating course for user:", session.user.email);

    // Find user by email to ensure we have the correct ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    console.log("Found user in database:", user.id);

    const body = await request.json();
    const { title, description, isPublished, videos } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 }
      );
    }

    console.log("Creating course:", { title, description, isPublished });

    // Create the course
    const course = await prisma.course.create({
      data: {
        title,
        description,
        isPublished: isPublished || false,
        teacherId: user.id,
      },
    });

    console.log("Course created successfully:", course.id);

    // Create lectures for each video
    if (videos && videos.length > 0) {
      for (let i = 0; i < videos.length; i++) {
        const video = videos[i];
        
        console.log("Creating lecture:", video.title);
        
        // Create the lecture
        const lecture = await prisma.lecture.create({
          data: {
            title: video.title,
            description: video.description,
            videoUrl: video.url || "", // Keep for compatibility
            thumbnail: video.thumbnail || "",
            order: video.order || i + 1,
            courseId: course.id,
            teacherId: user.id,
          },
        });

        // Update the video to link it to the lecture
        if (video.id) {
          await prisma.video.update({
            where: { id: video.id },
            data: { lectureId: lecture.id }
          });
        }

        console.log("Lecture created:", lecture.id);
      }
    }

    return NextResponse.json({
      message: "Course created successfully",
      id: course.id, // Add id at root level for easier access
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        isPublished: course.isPublished,
      },
    });
  } catch (error: unknown) {
    console.error("Error creating course:", error);
    
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2003') {
      return NextResponse.json(
        { error: "Foreign key constraint failed - user not found" },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
