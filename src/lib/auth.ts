import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { getDiscordClientId, getDiscordClientSecret } from "@/lib/credentials";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: schema.users,
    accountsTable: schema.accounts,
    sessionsTable: schema.sessions,
    verificationTokensTable: schema.verificationTokens,
  }),
  providers: [
    Discord({
      clientId: getDiscordClientId() || "placeholder",
      clientSecret: getDiscordClientSecret() || "placeholder",
      authorization:
        "https://discord.com/api/oauth2/authorize?scope=identify+guilds+guilds.members.read",
    }),
  ],
  callbacks: {
    async signIn({ account, profile }: { account: any; profile?: any }) {
      if (account?.provider === "discord" && profile) {
        return true;
      }
      return true;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.id = token.id ?? token.sub;
      }
      session.accessToken = token.accessToken;
      return session;
    },
    async jwt({ token, user, account }: { token: any; user?: any; account?: any }) {
      if (account?.provider === "discord") {
        token.discordId = account.providerAccountId;
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
      }
      if (user) {
        token.id = user.id;
      }
      return token;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt" as const,
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET || "dev-secret-change-in-production-please",
});
