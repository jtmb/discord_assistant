import { NextResponse } from "next/server";
import { writeCredentials, hasDiscordCredentials, isValidSnowflake } from "@/lib/credentials";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } = body;

    // Validate snowflake format (17-19 digit number ≤ 9223372036854775807)
    if (!DISCORD_CLIENT_ID || !isValidSnowflake(DISCORD_CLIENT_ID)) {
      return NextResponse.json(
        { error: "Invalid Discord Client ID. Must be a valid 17-19 digit snowflake (≤ 9223372036854775807)." },
        { status: 400 }
      );
    }

    if (!DISCORD_CLIENT_SECRET || DISCORD_CLIENT_SECRET.length < 10) {
      return NextResponse.json(
        { error: "Invalid Discord Client Secret. Must be at least 10 characters." },
        { status: 400 }
      );
    }

    await writeCredentials({ DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET });

    // Verify they were saved
    if (!hasDiscordCredentials()) {
      return NextResponse.json(
        { error: "Failed to persist credentials." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }
}
