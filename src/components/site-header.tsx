import { GiftIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { cn } from "cn";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSession } from "@/lib/session";

/**
 * The top of the pine stage. When a PageHero follows it, the two join into one
 * stage: the header squares its bottom corners. See DESIGN.md › Navigation.
 */
export function SiteHeader() {
  return (
    <header className="surface-stage mx-2 mt-2 rounded-2xl sm:mx-3 sm:mt-3 [&:has(+main_[data-slot=page-hero])]:rounded-b-none">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <GiftIcon className="size-5" aria-hidden />
          </span>
          Secret Santa
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="h-11 w-24 rounded-full" />}>
            <HeaderAccount />
          </Suspense>
        </div>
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
    <div className="flex items-center gap-1 sm:gap-2">
      {/* On phones it lives in the account menu, so the header fits at 375px. */}
      <Link href="/groups" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>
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
