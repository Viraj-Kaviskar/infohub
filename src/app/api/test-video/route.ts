import { NextRequest, NextResponse } from "next/server";
import { readdir } from "fs/promises";
import path from "path";

export async function GET(_request: NextRequest) {
  try {
    const uploadsDir = path.join(process.cwd(), "public", "uploads", "videos");
    
    try {
      const files = await readdir(uploadsDir);
      return NextResponse.json({
        message: "Video directory accessible",
        files: files.filter(file => file !== '.gitkeep'),
        totalFiles: files.length - 1
      });
    } catch {
      return NextResponse.json({
        message: "Video directory not accessible",
        error: "Directory access failed"
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
