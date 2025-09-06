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
    console.log("Starting file upload process");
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
      return NextResponse.json({ 
        error: "User not found. Please log out and log back in to refresh your session." 
      }, { status: 404 });
    }

    // Only teachers can upload videos
    if (user.role !== "TEACHER") {
      return NextResponse.json({ error: "Only teachers can upload videos" }, { status: 403 });
    }

    console.log("Using user ID:", user.id);

    // Parse the multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const lectureId = formData.get('lectureId') as string;

    // Validate required fields
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!title || title.trim() === "") {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ 
        error: `Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}` 
      }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        error: `File too large. Maximum size: ${MAX_FILE_SIZE / (1024 * 1024)}MB` 
      }, { status: 400 });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const uniqueFilename = `${timestamp}_${randomString}.${fileExtension}`;

    // Create directory structure: uploads/videos/{teacherId}/{lectureId}/
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'videos', user.id);
    if (lectureId) {
      const lectureDir = join(uploadDir, lectureId);
      if (!existsSync(lectureDir)) {
        await mkdir(lectureDir, { recursive: true });
      }
    } else {
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
    }

    // Save file
    const filePath = lectureId 
      ? join(uploadDir, lectureId, uniqueFilename)
      : join(uploadDir, uniqueFilename);
    
    const relativePath = lectureId
      ? `/uploads/videos/${user.id}/${lectureId}/${uniqueFilename}`
      : `/uploads/videos/${user.id}/${uniqueFilename}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    console.log("File saved to:", relativePath);

    // Generate thumbnail path (we'll create a placeholder for now)
    const thumbnailPath = `/uploads/thumbnails/${timestamp}_${randomString}.jpg`;

    // Create video record in database
    const video = await prisma.video.create({
      data: {
        title: title.trim(),
        description: description?.trim() || "",
        filePath: relativePath,
        thumbnail: thumbnailPath,
        fileSize: file.size,
        mimeType: file.type,
        originalFilename: file.name,
        order: 0, // Will be updated when assigned to lecture
        teacherId: user.id,
        lectureId: lectureId || null
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        lecture: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    console.log("Video record created:", video.id);

    return NextResponse.json({
      message: "Video uploaded successfully",
      video: {
        id: video.id,
        title: video.title,
        description: video.description,
        filePath: video.filePath,
        thumbnail: video.thumbnail,
        fileSize: video.fileSize,
        mimeType: video.mimeType,
        originalFilename: video.originalFilename,
        teacher: video.teacher,
        lecture: video.lecture,
        createdAt: video.createdAt
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Video upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
