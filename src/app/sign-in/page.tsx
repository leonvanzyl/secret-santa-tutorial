import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Skeleton } from "@/components/ui/skeleton";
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
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-12 sm:py-20">
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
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

  return (
    <SignInForm
      next={next}
      passwordEnabled={process.env.ENABLE_PASSWORD_SIGN_IN === "true"}
      missing={missingSignInSettings()}
      failed={Boolean((await searchParams).error)}
      joining={next.startsWith("/invite/")}
    />
  );
}
