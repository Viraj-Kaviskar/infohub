import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No active session" }, { status: 401 });
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ 
        error: "User not found in database. Please sign out and sign in again." 
      }, { status: 404 });
    }

    // Check if session user ID matches database user ID
    if (session.user.id !== user.id) {
      return NextResponse.json({
        message: "Session user ID mismatch detected",
        sessionUserId: session.user.id,
        databaseUserId: user.id,
        action: "Please sign out and sign in again to refresh your session"
      }, { status: 200 });
    }

    return NextResponse.json({
      message: "Session is valid",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Session refresh error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
