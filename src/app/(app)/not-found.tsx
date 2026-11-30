import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { buttonVariants } from "@/components/ui/button";

// Inside the signed-in area the layout already has the header and footer.
export default function AppNotFound() {
  return (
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
  );
}
