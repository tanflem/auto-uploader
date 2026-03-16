import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./db";
import { encrypt, decrypt } from "./crypto";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: [
            "openid",
            "email",
            "profile",
            "https://www.googleapis.com/auth/spreadsheets.readonly",
            "https://www.googleapis.com/auth/youtube.upload",
          ].join(" "),
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
  events: {
    async linkAccount({ account }) {
      const updates: Record<string, string> = {};

      if (account.refresh_token) {
        updates.refresh_token = encrypt(account.refresh_token);
      }
      if (account.access_token) {
        updates.access_token = encrypt(account.access_token);
      }

      if (Object.keys(updates).length > 0) {
        await prisma.account.update({
          where: {
            provider_providerAccountId: {
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          },
          data: updates,
        });
      }
    },
  },
  pages: {
    signIn: "/",
  },
});

export async function getDecryptedTokens(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" },
  });

  if (!account) return null;

  return {
    accessToken: account.access_token ? decrypt(account.access_token) : null,
    refreshToken: account.refresh_token
      ? decrypt(account.refresh_token)
      : null,
    expiresAt: account.expires_at,
  };
}

export async function refreshAccessToken(userId: string) {
  const tokens = await getDecryptedTokens(userId);
  if (!tokens?.refreshToken) {
    throw new Error("No refresh token available");
  }

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
      refresh_token: tokens.refreshToken,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`Token refresh failed: ${data.error_description || data.error}`);
  }

  const encryptedAccess = encrypt(data.access_token);
  await prisma.account.updateMany({
    where: { userId, provider: "google" },
    data: {
      access_token: encryptedAccess,
      expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
    },
  });

  return data.access_token as string;
}

export async function getValidAccessToken(userId: string): Promise<string> {
  const tokens = await getDecryptedTokens(userId);
  if (!tokens) throw new Error("No Google account linked");

  const now = Math.floor(Date.now() / 1000);
  if (tokens.accessToken && tokens.expiresAt && tokens.expiresAt > now + 60) {
    return tokens.accessToken;
  }

  return refreshAccessToken(userId);
}
