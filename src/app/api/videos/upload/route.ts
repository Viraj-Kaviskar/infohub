import { NextRequest, NextResponse } from "next/server";

// This endpoint is deprecated - redirect to file upload
export async function POST(_request: NextRequest) {
  return NextResponse.json({ 
    error: "This endpoint is deprecated. Please use /api/videos/upload-file for file uploads." 
  }, { status: 410 });
}