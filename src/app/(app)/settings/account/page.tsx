import { DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { count, eq } from "drizzle-orm";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { santaGroup } from "@/lib/db/schema";
import { listGroupsForUser } from "@/lib/groups";
import { requireUser } from "@/lib/session";
import { DeleteAccount } from "./delete-account";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account />
    </Suspense>
  );
}

const providerNames: Record<string, string> = { google: "Google", credential: "Test password" };

async function Account() {
  const session = await requireUser("/settings/account");
  const [accounts, groups, [{ n: organised }]] = await Promise.all([
    auth.api.listUserAccounts({ headers: await headers() }),
    listGroupsForUser(session.user.id),
    db.select({ n: count() }).from(santaGroup).where(eq(santaGroup.organizerId, session.user.id)),
  ]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>How you sign in</CardTitle>
          <CardDescription className="text-base">{session.user.email}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {accounts.map((account) => (
            <Badge key={account.id} variant="secondary">
              {providerNames[account.providerId] ?? account.providerId}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Download your data</CardTitle>
          <CardDescription className="text-base">
            Your name, email, the groups you&apos;re in, your wish lists and your own matches, as one
            file.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <a href="/settings/account/export" download className={buttonVariants({ variant: "outline" })}>
            <DownloadIcon data-icon="inline-start" />
            Download my data
          </a>
        </CardContent>
      </Card>

      <div className="pt-8">
        <Card className="ring-destructive/40">
          <CardHeader>
            <CardTitle>Delete your account</CardTitle>
            <CardDescription className="text-base">
              This happens straight away and can&apos;t be undone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DeleteAccount
              email={session.user.email}
              groupCount={groups.length}
              organisedCount={organised}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
