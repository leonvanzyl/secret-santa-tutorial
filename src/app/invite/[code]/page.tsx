import { CalendarIcon, GiftIcon, UsersIcon, WalletIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cache, Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { groupMember } from "@/lib/db/schema";
import { formatExchangeDate, getInvitePreview } from "@/lib/groups";
import { getSession } from "@/lib/session";
import { JoinButton } from "./join-button";

const loadInvite = cache(getInvitePreview);

// Invite pages are shared in chats, so they get a real preview card, but they
// stay out of search results. They are deliberately not blocked in robots.txt:
// a crawler that can't fetch the page never sees the noindex, and chat apps
// can't build the preview.
export async function generateMetadata({ params }: PageProps<"/invite/[code]">): Promise<Metadata> {
  const invite = await loadInvite((await params).code);
  if (!invite) return { title: "Invite not found", robots: { index: false, follow: false } };
  const title = `Join ${invite.name}`;
  const description = `${invite.organizerName} invited you to their Secret Santa. Sign in with Google, add a wish list, and wait for the draw.`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website" },
  };
}

export default function InvitePage({ params }: PageProps<"/invite/[code]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12 sm:py-20">
        <Suspense fallback={<PageSkeleton />}>
          <Invite params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Invite({ params }: { params: PageProps<"/invite/[code]">["params"] }) {
  const { code } = await params;
  const invite = await loadInvite(code);

  if (!invite) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">This invite link doesn&apos;t work</CardTitle>
          <CardDescription className="text-base">
            The group may have been deleted, or the link was copied only partly. Ask the organiser
            to send it again.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go to the home page
          </Link>
        </CardFooter>
      </Card>
    );
  }

  const session = await getSession();
  if (session) {
    const [membership] = await db
      .select({ id: groupMember.id })
      .from(groupMember)
      .where(and(eq(groupMember.groupId, invite.id), eq(groupMember.userId, session.user.id)));
    if (membership) redirect(`/groups/${invite.id}`);
  }

  const date = formatExchangeDate(invite.exchangeDate);

  return (
    <Card>
      <CardHeader>
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <GiftIcon aria-hidden />
        </span>
        <CardDescription className="text-base">
          {invite.organizerName} invited you to
        </CardDescription>
        <CardTitle className="text-2xl break-words">{invite.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-muted-foreground">
        <span className="flex items-center gap-2">
          <UsersIcon className="size-4" aria-hidden />
          {invite.memberCount} {invite.memberCount === 1 ? "person has" : "people have"} joined
        </span>
        {date ? (
          <span className="flex items-center gap-2">
            <CalendarIcon className="size-4" aria-hidden />
            Gift exchange on {date}
          </span>
        ) : null}
        {invite.budget ? (
          <span className="flex items-center gap-2">
            <WalletIcon className="size-4" aria-hidden />
            Spending limit: {invite.budget}
          </span>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-3">
        {invite.drawnAt ? (
          <p>
            Names have already been drawn for this group, so it can&apos;t take anyone new. If you
            should be in it, ask {invite.organizerName.split(" ")[0]} to cancel the draw.
          </p>
        ) : session ? (
          <JoinButton code={code} groupName={invite.name} />
        ) : (
          <>
            <Link href={`/sign-in?next=${encodeURIComponent(`/invite/${code}`)}`} className={buttonVariants({ size: "lg" })}>
              Sign in to join
            </Link>
            <p className="text-sm text-muted-foreground">
              You&apos;ll sign in with Google, then come back here to join.
            </p>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
