import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/page-skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const session = await requireUser("/settings");
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your name</CardTitle>
        <CardDescription className="text-base">
          This is how you appear in your groups. Your email address ({session.user.email}) comes
          from your Google account and is only used to sign you in.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm name={session.user.name} />
      </CardContent>
    </Card>
  );
}
