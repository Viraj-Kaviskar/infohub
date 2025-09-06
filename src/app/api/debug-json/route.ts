import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // Test different scenarios that might cause HTML responses
    
    const { searchParams } = new URL(request.url);
    const test = searchParams.get("test");
    
    switch (test) {
      case "error":
        return NextResponse.json(
          { error: "Test error response" },
          { status: 500 }
        );
      
      case "notfound":
        return NextResponse.json(
          { error: "Not found" },
          { status: 404 }
        );
      
      case "unauthorized":
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        );
      
      default:
        return NextResponse.json({
          message: "Debug endpoint working",
          timestamp: new Date().toISOString(),
          url: request.url,
          method: request.method,
          headers: Object.fromEntries(request.headers.entries())
        });
    }
  } catch (error) {
    console.error("Debug endpoint error:", error);
    return NextResponse.json(
      { 
        error: "Debug endpoint failed",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
