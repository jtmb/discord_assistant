import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  return NextResponse.json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
}
