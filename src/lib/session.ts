import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

/** The signed-in session for this request, or null. Read once per request. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/** The session, or a redirect to sign-in that comes back to `returnTo`. */
export async function requireUser(returnTo?: string) {
  const session = await getSession();
  if (!session) {
    redirect(returnTo ? `/sign-in?next=${encodeURIComponent(returnTo)}` : "/sign-in");
  }
  return session;
}

/** Admin-only pages and actions. Hiding a link is presentation; this is the check. */
export async function requireAdmin() {
  const session = await requireUser();
  if (session.user.role !== "admin") notFound();
  return session;
}
