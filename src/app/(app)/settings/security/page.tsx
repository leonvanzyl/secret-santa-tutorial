import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import { CardsSkeleton } from "@/components/page-skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import { SessionList } from "./session-list";

export const metadata: Metadata = { title: "Where you're signed in", robots: { index: false } };

export default function SecurityPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <Security />
    </Suspense>
  );
}

/** "Chrome on Windows" from a user-agent string. Good enough to recognise a device. */
function describeDevice(userAgent: string | null | undefined) {
  if (!userAgent) return "Unknown device";
  const browser =
    /Edg\//.test(userAgent) ? "Edge"
    : /OPR\//.test(userAgent) ? "Opera"
    : /Firefox\//.test(userAgent) ? "Firefox"
    : /Chrome\//.test(userAgent) ? "Chrome"
    : /Safari\//.test(userAgent) ? "Safari"
    : "A browser";
  const os =
    /iPhone|iPad/.test(userAgent) ? "iPhone or iPad"
    : /Android/.test(userAgent) ? "Android"
    : /Windows/.test(userAgent) ? "Windows"
    : /Mac OS X/.test(userAgent) ? "Mac"
    : /Linux/.test(userAgent) ? "Linux"
    : "an unknown system";
  return `${browser} on ${os}`;
}

async function Security() {
  const session = await requireUser("/settings/security");
  const sessions = await auth.api.listSessions({ headers: await headers() });

  const rows = sessions
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((s) => ({
      token: s.token,
      device: describeDevice(s.userAgent),
      ipAddress: s.ipAddress ?? null,
      lastActive: new Date(s.updatedAt).toISOString(),
      current: s.token === session.session.token,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Where you&apos;re signed in</CardTitle>
        <CardDescription className="text-base">
          If you don&apos;t recognise a device, sign it out.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SessionList sessions={rows} />
      </CardContent>
    </Card>
  );
}
