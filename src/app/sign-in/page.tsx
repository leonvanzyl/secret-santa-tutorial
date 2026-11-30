import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { PageBody, PageHero } from "@/components/page-hero";
import { PageSkeleton } from "@/components/page-skeleton";
import { getSession } from "@/lib/session";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

/** The settings Google sign-in needs here that aren't set. Names only, never values. */
function missingSignInSettings() {
  const needed = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "BETTER_AUTH_SECRET"];
  // Previews route Google's callback through production, which needs the shared secret.
  if (process.env.VERCEL_ENV === "preview") needed.push("OAUTH_PROXY_SECRET");
  return needed.filter((name) => !process.env[name]);
}

/** Only same-site paths, so the link can't bounce someone to another website. */
function safeNext(value: string | string[] | undefined) {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/groups";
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
  const next = safeNext((await searchParams).next);
  if (await getSession()) redirect(next);

  const joining = next.startsWith("/invite/");

  return (
    <>
      <PageHero
        size="narrow"
        title={joining ? "Sign in to join the group" : "Sign in to Secret Santa"}
        description={
          joining
            ? "Use your Google account, then you'll come back to the invite to join."
            : "Use your Google account. There's no password to remember."
        }
      />
      <PageBody size="narrow">
        <SignInForm
          next={next}
          passwordEnabled={process.env.ENABLE_PASSWORD_SIGN_IN === "true"}
          missing={missingSignInSettings()}
          failed={Boolean((await searchParams).error)}
        />
      </PageBody>
    </>
  );
}
