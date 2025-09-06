import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { stat } from "fs/promises";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    
    // Security: Validate filename to prevent directory traversal
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    // Videos are public - no authentication required
    // Uncomment below if you want to restrict access to authenticated users only
    // const session = await getServerSession(authOptions);
    // if (!session?.user) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    // Construct file path
    const filePath = path.join(process.cwd(), "public", "uploads", "videos", filename);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Get file stats
    const stats = await stat(filePath);
    const fileSize = stats.size;
    
    // Determine content type based on file extension
    const ext = path.extname(filename).toLowerCase();
    let contentType = 'video/mp4'; // Default content type
    
    // Set content type based on file extension
    switch (ext) {
      case '.mp4':
        contentType = 'video/mp4';
        break;
      case '.webm':
        contentType = 'video/webm';
        break;
      case '.ogg':
        contentType = 'video/ogg';
        break;
      case '.avi':
        contentType = 'video/x-msvideo';
        break;
      case '.mov':
        contentType = 'video/quicktime';
        break;
      case '.mkv':
        contentType = 'video/x-matroska';
        break;
      default:
        contentType = 'video/mp4';
    }

    // Handle range requests for video streaming
    const rangeHeader = request.headers.get('range');
    
    if (rangeHeader) {
      // Parse the range header
      const parts = rangeHeader.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : Math.min(start + 1024 * 1024, fileSize - 1); // Limit chunk size to 1MB
      const chunkSize = end - start + 1;
      
      // Validate range request
      if (isNaN(start) || isNaN(end) || start < 0 || end >= fileSize || start > end) {
        return new NextResponse(null, {
          status: 416, // Range Not Satisfiable
          headers: {
            'Content-Range': `bytes */${fileSize}`,
            'Accept-Ranges': 'bytes',
          },
        });
      }
      
      // Create read stream for the specific range
      const fileStream = fs.createReadStream(filePath, { start, end });
      const streamData = await new Promise<Buffer>((resolve) => {
        const chunks: Buffer[] = [];
        fileStream.on('data', (chunk) => chunks.push(chunk as Buffer));
        fileStream.on('end', () => resolve(Buffer.concat(chunks)));
      });
      
      // Return partial content response
      return new NextResponse(new Uint8Array(streamData), {
        status: 206, // Partial Content
        headers: {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize.toString(),
          'Content-Disposition': `inline; filename="${filename}"`,
          'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
        },
      });
    }
    
    // If no range header, return the first chunk of the file
    // This is more efficient than sending the entire file at once
    const INITIAL_CHUNK_SIZE = 1024 * 1024; // 1MB
    const end = Math.min(INITIAL_CHUNK_SIZE - 1, fileSize - 1);
    const chunkSize = end + 1;
    
    const fileStream = fs.createReadStream(filePath, { start: 0, end });
    const streamData = await new Promise<Buffer>((resolve) => {
      const chunks: Buffer[] = [];
      fileStream.on('data', (chunk) => chunks.push(chunk as Buffer));
      fileStream.on('end', () => resolve(Buffer.concat(chunks)));
    });
    
    return new NextResponse(new Uint8Array(streamData), {
      status: 206, // Partial Content
      headers: {
        'Content-Type': contentType,
        'Content-Range': `bytes 0-${end}/${fileSize}`,
        'Content-Length': chunkSize.toString(),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Video serving error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
