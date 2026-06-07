import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
  permissions_new: string;
}

export interface AdminGuild {
  id: string;
  name: string;
  icon: string | null;
  iconUrl: string | null;
  owner: boolean;
}

function getIconUrl(id: string, icon: string | null): string | null {
  if (!icon) return null;
  const ext = icon.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/icons/${id}/${icon}.${ext}?size=64`;
}

/** Check if user has Administrator or Manage Guild permission (0x8 | 0x20 = 0x28) */
function canManage(permissions: string): boolean {
  const perms = BigInt(permissions);
  const ADMINISTRATOR = BigInt(0x8);
  const MANAGE_GUILD = BigInt(0x20);
  return (perms & ADMINISTRATOR) === ADMINISTRATOR || (perms & MANAGE_GUILD) === MANAGE_GUILD;
}

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;

    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated with Discord", guilds: [] }, { status: 401 });
    }

    let res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    // Handle rate limiting — retry once after the specified delay
    if (res.status === 429) {
      const retryAfter = parseFloat(res.headers.get("retry-after") || "1");
      console.log(`[Guilds API] Rate limited, waiting ${retryAfter}s...`);
      await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000 + 100));
      res = await fetch("https://discord.com/api/v10/users/@me/guilds", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    }

    if (!res.ok) {
      console.error("[Guilds API] Discord API error:", res.status);
      return NextResponse.json({ error: "Failed to fetch guilds from Discord", guilds: [] }, { status: 502 });
    }

    const guilds: DiscordGuild[] = await res.json();

    const adminGuilds: AdminGuild[] = guilds
      .filter((g) => g.owner || canManage(g.permissions))
      .map((g) => ({
        id: g.id,
        name: g.name,
        icon: g.icon,
        iconUrl: getIconUrl(g.id, g.icon),
        owner: g.owner,
      }));

    return NextResponse.json({ guilds: adminGuilds });
  } catch (err) {
    console.error("[Guilds API] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
