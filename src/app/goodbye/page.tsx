import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your account was deleted", robots: { index: false } };

export default function GoodbyePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-col items-start gap-4 px-4 py-20">
        <h1 className="text-2xl font-semibold">Your account was deleted</h1>
        <p className="text-muted-foreground">
          Everything that was yours has gone. Thanks for drawing names with us, and have a lovely
          holiday.
        </p>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to the home page
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
