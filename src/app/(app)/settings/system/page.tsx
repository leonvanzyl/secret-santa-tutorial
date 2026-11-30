import { CircleCheckIcon, CircleDashedIcon, TriangleAlertIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/session";
import { actionLabels, getRecentActivity, getSystemStatus, getTotals } from "@/lib/system-status";

export const metadata: Metadata = { title: "System", robots: { index: false } };

export default function SystemPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <System />
    </Suspense>
  );
}

function describe(detail: unknown) {
  if (!detail || typeof detail !== "object") return null;
  const d = detail as Record<string, unknown>;
  const parts: string[] = [];
  if (typeof d.people === "number") parts.push(`${d.people} people`);
  if (typeof d.name === "string") parts.push(d.name);
  if (typeof d.reason === "string") parts.push(d.reason);
  if (d.drawCancelled === true) parts.push("the draw was cancelled");
  return parts.join(" · ") || null;
}

async function System() {
  await requireAdmin();
  const [status, totals, activity] = await Promise.all([
    getSystemStatus(),
    getTotals(),
    getRecentActivity(),
  ]);

  return (
    <>
      {status.testSignIn ? (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>Test sign-in is on</AlertTitle>
          <AlertDescription>
            Email and password sign-in is enabled here ({status.environment}) for testing. It should
            only ever be on in development.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Set up</CardTitle>
          <CardDescription className="text-base">
            Running in <strong>{status.environment}</strong> at {status.siteUrl}. Settings are
            managed with the Vercel CLI; this page only shows whether each one is there.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col divide-y">
            {status.checks.map((check) => (
              <li key={check.name} className="flex items-start gap-3 py-3">
                {check.ready ? (
                  <CircleCheckIcon className="mt-0.5 shrink-0 text-secondary-foreground" aria-hidden />
                ) : (
                  <CircleDashedIcon className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <div className="flex flex-col">
                  <span className="font-medium">
                    {check.name}: {check.ready ? "ready" : "not configured yet"}
                  </span>
                  <span className="text-sm text-muted-foreground">{check.hint}</span>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>In numbers</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {[
            { label: "People", value: totals.people },
            { label: "Groups", value: totals.groups },
            { label: "Names drawn", value: totals.drawn },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="text-2xl font-semibold">{stat.value}</span>
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>What happened</CardTitle>
          <CardDescription className="text-base">
            The latest {activity.length} events, newest first. Who drew whom is never recorded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <p className="text-muted-foreground">Nothing has happened yet.</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {activity.map((entry) => {
                const extra = describe(entry.detail);
                return (
                  <li key={entry.id} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <span>
                      <span className="font-medium">{entry.userName ?? "Someone"}</span>{" "}
                      <span className="lowercase">{actionLabels[entry.action] ?? entry.action}</span>
                      {extra ? <span className="text-muted-foreground"> · {extra}</span> : null}
                    </span>
                    <time className="shrink-0 text-sm text-muted-foreground" dateTime={entry.createdAt.toISOString()}>
                      {entry.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
