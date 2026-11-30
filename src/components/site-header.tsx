import { GiftIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <GiftIcon className="text-primary" aria-hidden />
          Secret Santa
        </Link>
        <Suspense fallback={<Skeleton className="h-11 w-28 rounded-lg" />}>
          <HeaderAccount />
        </Suspense>
      </div>
    </header>
  );
}

async function HeaderAccount() {
  const session = await getSession();
  if (!session) {
    return (
      <Link href="/sign-in" className={buttonVariants({ variant: "outline" })}>
        Sign in
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Link href="/groups" className={buttonVariants({ variant: "ghost" })}>
        Your groups
      </Link>
      <UserMenu
        name={session.user.name}
        email={session.user.email}
        image={session.user.image ?? null}
        isAdmin={session.user.role === "admin"}
      />
    </div>
  );
}
