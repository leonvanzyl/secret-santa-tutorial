import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-col items-start gap-4 px-4 py-20">
        <h1 className="text-2xl font-semibold">Nothing here</h1>
        <p className="text-muted-foreground">
          This page doesn&apos;t exist, or it belongs to a group you&apos;re not in. If someone sent
          you a link, ask them for the group&apos;s invite link instead.
        </p>
        <Link href="/groups" className={buttonVariants({ variant: "outline" })}>
          Go to your groups
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
