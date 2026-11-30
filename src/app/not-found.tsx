import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <PageHero
          size="narrow"
          title="Nothing here"
          description="This page doesn't exist, or it belongs to a group you're not in. If someone sent you a link, ask them for the group's invite link instead."
          actions={
            <Link href="/groups" className={buttonVariants({ variant: "outline" })}>
              Go to your groups
            </Link>
          }
        />
      </main>
      <SiteFooter />
    </>
  );
}
