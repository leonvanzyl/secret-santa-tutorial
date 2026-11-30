import { CalendarIcon, GiftIcon, PlusIcon, UsersIcon, WalletIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/page-hero";
import { PageSkeleton } from "@/components/page-skeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Suspense fallback={<PageSkeleton title="Your groups" />}>
      <Groups />
    </Suspense>
  );
}

async function Groups() {
  const session = await requireUser("/groups");
  const groups = await listGroupsForUser(session.user.id);

  if (groups.length === 0) {
    return (
      <>
        <PageHero title="Your groups" description="Every gift swap you start or join lands here." />
        <PageBody>
          <Card>
            <CardContent>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <GiftIcon />
                  </EmptyMedia>
                  <EmptyTitle>No gift swaps yet</EmptyTitle>
                  <EmptyDescription>Start one for the family or the office, or open the invite link someone sent you.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Link href="/groups/new" className={buttonVariants()}>
                    <PlusIcon data-icon="inline-start" />
                    Start a group
                  </Link>
                </EmptyContent>
              </Empty>
            </CardContent>
          </Card>
        </PageBody>
      </>
    );
  }

  return (
    <>
      <PageHero
        title="Your groups"
        description={`You're in ${groups.length} ${groups.length === 1 ? "gift swap" : "gift swaps"} this year.`}
        actions={
          <Link href="/groups/new" className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            Start a group
          </Link>
        }
      />
      <PageBody>
        <ul className="flex flex-col gap-4">
          {groups.map((group) => {
            const date = formatExchangeDate(group.exchangeDate);
            return (
              <li key={group.id}>
                <Link
                  href={`/groups/${group.id}`}
                  className="block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Card className="transition-colors hover:bg-accent/60">
                    <CardHeader>
                      <CardTitle className="break-words">{group.name}</CardTitle>
                      <CardDescription className="flex flex-wrap gap-x-4 gap-y-1 text-base">
                        <span className="flex items-center gap-1.5">
                          <UsersIcon className="size-4" aria-hidden />
                          {group.memberCount} {group.memberCount === 1 ? "person" : "people"}
                        </span>
                        {date ? (
                          <span className="flex items-center gap-1.5">
                            <CalendarIcon className="size-4" aria-hidden />
                            {date}
                          </span>
                        ) : null}
                        {group.budget ? (
                          <span className="flex items-center gap-1.5">
                            <WalletIcon className="size-4" aria-hidden />
                            {group.budget}
                          </span>
                        ) : null}
                      </CardDescription>
                      <CardAction className="flex flex-col items-end gap-1.5">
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
      </PageBody>
    </>
  );
}
