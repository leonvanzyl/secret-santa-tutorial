import { CalendarIcon, GiftIcon, PlusIcon, UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatExchangeDate, listGroupsForUser } from "@/lib/groups";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Your groups" };

export default function GroupsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Groups />
    </Suspense>
  );
}

async function Groups() {
  const session = await requireUser("/groups");
  const groups = await listGroupsForUser(session.user.id);

  if (groups.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <GiftIcon />
          </EmptyMedia>
          <EmptyTitle>You&apos;re not in any groups yet</EmptyTitle>
          <EmptyDescription>
            Start one, or open an invite link someone sent you.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/groups/new" className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            Start a group
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Your groups</h1>
        <Link href="/groups/new" className={buttonVariants()}>
          <PlusIcon data-icon="inline-start" />
          Start a group
        </Link>
      </div>
      <ul className="flex flex-col gap-4">
        {groups.map((group) => {
          const date = formatExchangeDate(group.exchangeDate);
          return (
            <li key={group.id}>
              <Link href={`/groups/${group.id}`} className="block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                <Card className="transition-colors hover:bg-accent/40">
                  <CardHeader>
                    <CardTitle>{group.name}</CardTitle>
                    <CardDescription className="flex flex-wrap gap-x-4 gap-y-1">
                      <span className="flex items-center gap-1">
                        <UsersIcon className="size-4" aria-hidden />
                        {group.memberCount} {group.memberCount === 1 ? "person" : "people"}
                      </span>
                      {date ? (
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="size-4" aria-hidden />
                          {date}
                        </span>
                      ) : null}
                      {group.budget ? <span>Spending limit: {group.budget}</span> : null}
                    </CardDescription>
                    <CardAction className="flex flex-col items-end gap-1">
                      {group.drawnAt ? (
                        <Badge variant="secondary">Names drawn</Badge>
                      ) : (
                        <Badge variant="outline">Waiting for the draw</Badge>
                      )}
                      {group.isOrganizer ? (
                        <span className="text-sm text-muted-foreground">You&apos;re organising</span>
                      ) : null}
                    </CardAction>
                  </CardHeader>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
