"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function Nav() {
  const { data: session, status } = useSession();

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold tracking-tight">
            Auto Uploader
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {status === "loading" && (
            <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
          )}
          {status === "unauthenticated" && (
            <Button onClick={() => signIn("google")} size="sm">
              Sign in with Google
            </Button>
          )}
          {status === "authenticated" && session?.user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {session.user.email}
              </span>
              {session.user.image && (
                <img
                  src={session.user.image}
                  alt=""
                  className="h-8 w-8 rounded-full"
                />
              )}
              <Button
                onClick={() => signOut()}
                variant="outline"
                size="sm"
              >
                Sign out
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
