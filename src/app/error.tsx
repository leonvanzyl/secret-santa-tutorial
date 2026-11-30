"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Shown when a page fails on the server. For visitors it says what to do next;
 * for whoever runs the app it names the settings that cause this most often,
 * since the system page can't load when they're missing.
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-start gap-4 px-4 py-20">
      <h1 className="text-2xl font-semibold">Something went wrong on our side</h1>
      <p className="text-muted-foreground">
        It isn&apos;t anything you did. Try again in a moment.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Go to the home page
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        If you run this app: check that <code>DATABASE_URL</code> and <code>BETTER_AUTH_SECRET</code>{" "}
        are set for this environment with <code>vercel env ls</code>, then redeploy.
      </p>
    </main>
  );
}
