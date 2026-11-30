import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/page-hero";
import { CardsSkeleton } from "@/components/page-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { createGroup } from "../actions";
import { GroupForm } from "../group-form";

export const metadata: Metadata = { title: "Start a group" };

export default function NewGroupPage() {
  return (
    <>
      <PageHero
        title="Start a group"
        description="Give it a name and a budget. Next, you'll get a link to drop in the group chat. You can change all of this later."
      />
      <PageBody>
        <Suspense fallback={<CardsSkeleton />}>
          <NewGroup />
        </Suspense>
      </PageBody>
    </>
  );
}

async function NewGroup() {
  await requireUser("/groups/new");
  return (
    <Card>
      <CardContent>
        <GroupForm action={createGroup} submitLabel="Create group" cancelHref="/groups" />
      </CardContent>
    </Card>
  );
}
