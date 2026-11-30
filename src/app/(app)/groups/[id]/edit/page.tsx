import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/page-hero";
import { PageSkeleton } from "@/components/page-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { getGroupForMember } from "@/lib/groups";
import { requireUser } from "@/lib/session";
import { updateGroup } from "../../actions";
import { GroupForm } from "../../group-form";

export const metadata: Metadata = { title: "Edit group", robots: { index: false } };

// Everything here depends on who's signed in and whether they're in the group,
// so the page can't have an instant shell. Opting out of instant-navigation
// validation is what Next.js documents for session-gated routes.
export const instant = false;

export default function EditGroupPage({ params }: PageProps<"/groups/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditGroup params={params} />
    </Suspense>
  );
}

async function EditGroup({ params }: { params: PageProps<"/groups/[id]/edit">["params"] }) {
  const { id } = await params;
  const session = await requireUser(`/groups/${id}/edit`);
  const view = await getGroupForMember(id, session.user.id);
  if (!view || !view.isOrganizer) notFound();

  return (
    <>
      <PageHero kicker="Edit group" title={view.group.name} />
      <PageBody>
        <Card>
          <CardContent>
            <GroupForm
              action={updateGroup.bind(null, id)}
              values={view.group}
              submitLabel="Save changes"
              cancelHref={`/groups/${id}`}
            />
          </CardContent>
        </Card>
      </PageBody>
    </>
  );
}
