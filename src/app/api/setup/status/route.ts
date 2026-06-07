import { NextResponse } from "next/server";
import { hasDiscordCredentials } from "@/lib/credentials";

export async function GET() {
  const configured = hasDiscordCredentials();
  return NextResponse.json({ configured });
}
