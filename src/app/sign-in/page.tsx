import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PageBody, PageHero } from "@/components/page-hero";
import { PageSkeleton } from "@/components/page-skeleton";
import { safeNext } from "@/lib/safe-next";
import { getSession } from "@/lib/session";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

/**
 * How a Google sign-in that came back to this page went wrong. Better Auth adds
 * `error` to the URL, so it may appear more than once.
 */
function googleError(error: string | string[] | undefined) {
  const codes = Array.isArray(error) ? error : error ? [error] : [];
  if (codes.length === 0) return null;
  // Google tried to sign in to an account that signs in with a password (see auth.ts).
  if (codes.includes("account_not_linked")) return "account-not-linked" as const;
  return "failed" as const;
}

/** The settings Google sign-in needs here that aren't set. Names only, never values. */
function missingSignInSettings() {
  const needed = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "BETTER_AUTH_SECRET"];
  // Previews route Google's callback through production, which needs the shared secret.
  if (process.env.VERCEL_ENV === "preview") needed.push("OAUTH_PROXY_SECRET");
  return needed.filter((name) => !process.env[name]);
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<PageSkeleton title="Sign in" size="narrow" />}>
          <SignIn searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function SignIn({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await getSession()) redirect(next);

  const joining = next.startsWith("/invite/");

  return (
    <>
      <PageHero
        size="narrow"
        title={joining ? "Sign in to join the group" : "Sign in to Secret Santa"}
        description={
          joining
            ? "Continue with Google or use your email, then you'll come back to the invite to join."
            : "Continue with Google, or use your email and a password."
        }
      />
      <PageBody size="narrow">
        <SignInForm next={next} missing={missingSignInSettings()} googleError={googleError(params.error)} />
      </PageBody>
    </>
  );
}
