import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { createGroup } from "../actions";
import { GroupForm } from "../group-form";

export const metadata: Metadata = { title: "Start a group" };

export default function NewGroupPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewGroup />
    </Suspense>
  );
}

async function NewGroup() {
  await requireUser("/groups/new");
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Start a group</CardTitle>
        <CardDescription className="text-base">
          You&apos;ll get an invite link to share once it&apos;s made. You can change any of this
          later.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <GroupForm action={createGroup} submitLabel="Create group" cancelHref="/groups" />
      </CardContent>
    </Card>
  );
}
