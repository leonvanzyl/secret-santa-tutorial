import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your account was deleted", robots: { index: false } };

export default function GoodbyePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <PageHero
          size="narrow"
          title="Your account was deleted"
          description="Everything that was yours has gone. Thanks for drawing names with us, and have a lovely holiday."
          actions={
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to the home page
            </Link>
          }
        />
      </main>
      <SiteFooter />
    </>
  );
}
