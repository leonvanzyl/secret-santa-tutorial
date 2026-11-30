import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Inside the signed-in area the layout already has the header and footer.
export default function AppNotFound() {
  return (
    <div className="flex max-w-md flex-col items-start gap-4 py-12">
      <h1 className="text-2xl font-semibold">Nothing here</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist, or it belongs to a group you&apos;re not in. If someone sent you
        a link, ask them for the group&apos;s invite link instead.
      </p>
      <Link href="/groups" className={buttonVariants({ variant: "outline" })}>
        Go to your groups
      </Link>
    </div>
  );
}
