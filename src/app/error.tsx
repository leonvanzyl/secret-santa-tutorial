"use client";

import Link from "next/link";
import { PageBody, PageHero } from "@/components/page-hero";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Shown when a page fails on the server. For visitors it says what to do next;
 * for whoever runs the app it names the settings that cause this most often,
 * since the system page can't load when they're missing.
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col">
      <PageHero
        size="narrow"
        title="Something went wrong on our side"
        description="It isn't anything you did. Try again in a moment."
        actions={
          <>
            <Button onClick={reset}>Try again</Button>
            <Link href="/" className={buttonVariants({ variant: "ghost" })}>
              Go to the home page
            </Link>
          </>
        }
      />
      <PageBody size="narrow">
        <Card size="sm">
          <CardContent className="text-muted-foreground">
            If you run this app: check that <code>DATABASE_URL</code> and <code>BETTER_AUTH_SECRET</code>{" "}
            are set for this environment with <code>vercel env ls</code>, then redeploy.
          </CardContent>
        </Card>
      </PageBody>
    </main>
  );
}
