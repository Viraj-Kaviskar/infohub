import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

// Allowed video MIME types
const ALLOWED_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/avi',
  'video/mov',
  'video/wmv',
  'video/flv',
  'video/mkv'
];

// Maximum file size (100MB)
const MAX_FILE_SIZE = 100 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    console.log("Starting course with videos upload process");
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find user by email to ensure we have the correct ID
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      console.error("User not found in database:", session.user.email);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Only teachers can upload courses with videos
    if (user.role !== "TEACHER") {
      return NextResponse.json({ error: "Only teachers can upload courses with videos" }, { status: 403 });
    }

    console.log("Using user ID:", user.id);

    // Parse the multipart form data
    const formData = await request.formData();
    const courseTitle = formData.get('courseTitle') as string;
    const courseDescription = formData.get('courseDescription') as string;
    const coursePrice = formData.get('coursePrice') as string;
    const isPublished = formData.get('isPublished') === 'true';
    
    // Get all video files
    const videoFiles: File[] = [];
    const videoTitles: string[] = [];
    const videoDescriptions: string[] = [];
    
    let index = 0;
    while (formData.get(`video_${index}`)) {
      const file = formData.get(`video_${index}`) as File;
      const title = formData.get(`videoTitle_${index}`) as string;
      const description = formData.get(`videoDescription_${index}`) as string;
      
      if (file && title) {
        videoFiles.push(file);
        videoTitles.push(title);
        videoDescriptions.push(description || '');
      }
      index++;
    }

    // Validate required fields
    if (!courseTitle || courseTitle.trim() === "") {
      return NextResponse.json({ error: "Course title is required" }, { status: 400 });
    }

    if (videoFiles.length === 0) {
      return NextResponse.json({ error: "At least one video is required" }, { status: 400 });
    }

    // Validate all video files
    for (let i = 0; i < videoFiles.length; i++) {
      const file = videoFiles[i];
      
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json({ 
          error: `Invalid file type for video ${i + 1}. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}` 
        }, { status: 400 });
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ 
          error: `File too large for video ${i + 1}. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB` 
        }, { status: 400 });
      }
    }

    // Create course
    const course = await prisma.course.create({
      data: {
        title: courseTitle.trim(),
        description: courseDescription?.trim() || "",
        price: parseFloat(coursePrice) || 0.0,
        isPublished: isPublished,
        teacherId: user.id
      }
    });

    console.log("Course created:", course.id);

    // Create lecture for the course
    const lecture = await prisma.lecture.create({
      data: {
        title: `${courseTitle} - Main Lecture`,
        description: courseDescription?.trim() || "",
        order: 1,
        courseId: course.id,
        teacherId: user.id,
        videoUrl: "" // Empty for file-based videos
      }
    });

    console.log("Lecture created:", lecture.id);

    // Create upload directory
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'videos', user.id, lecture.id);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Upload and create video records
    const uploadedVideos = [];
    
    for (let i = 0; i < videoFiles.length; i++) {
      const file = videoFiles[i];
      const title = videoTitles[i];
      const description = videoDescriptions[i];

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileExtension = file.name.split('.').pop();
      const uniqueFilename = `${timestamp}_${randomString}.${fileExtension}`;

      // Save file
      const filePath = join(uploadDir, uniqueFilename);
      const relativePath = `/uploads/videos/${user.id}/${lecture.id}/${uniqueFilename}`;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);

      // Generate thumbnail path
      const thumbnailPath = `/uploads/thumbnails/${timestamp}_${randomString}.jpg`;

      // Create video record
      const video = await prisma.video.create({
        data: {
          title: title.trim(),
          description: description.trim(),
          filePath: relativePath,
          thumbnail: thumbnailPath,
          fileSize: file.size,
          mimeType: file.type,
          originalFilename: file.name,
          order: i + 1,
          teacherId: user.id,
          lectureId: lecture.id
        }
      });

      uploadedVideos.push(video);
      console.log(`Video ${i + 1} uploaded:`, video.id);
    }

    return NextResponse.json({
      message: "Course with videos uploaded successfully",
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        price: course.price,
        isPublished: course.isPublished
      },
      lecture: {
        id: lecture.id,
        title: lecture.title,
        description: lecture.description
      },
      videos: uploadedVideos.map(video => ({
        id: video.id,
        title: video.title,
        description: video.description,
        filePath: video.filePath,
        thumbnail: video.thumbnail,
        fileSize: video.fileSize,
        mimeType: video.mimeType,
        originalFilename: video.originalFilename,
        order: video.order
      }))
    }, { status: 201 });

  } catch (error) {
    console.error("Course with videos upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}