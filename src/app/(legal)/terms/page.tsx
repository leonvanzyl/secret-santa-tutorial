import type { Metadata } from "next";
import Link from "next/link";
import { Blank } from "@/components/legal-blank";
import { legal } from "@/lib/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "The rules for using Secret Santa.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms">
      <p>
        These terms are between you and {legal.entity ?? <Blank field="entity" />}, who runs{" "}
        {legal.appName}. By signing in you agree to them.
      </p>

      <h2>What the app is</h2>
      <p>
        A free tool for running a Secret Santa: groups, invite links, wish lists and a random draw.
        It costs nothing to use.
      </p>

      <h2>Your account</h2>
      <p>
        You sign in with your Google account or with an email and password, and are responsible for
        what happens under it. Use your own email address, keep your password to yourself, and only
        add people to a group by sending them the invite link; don&apos;t sign in as anyone else.
      </p>

      <h2>Fair use</h2>
      <ul>
        <li>Don&apos;t use the app to harass anyone, or to post anything unlawful or hateful.</li>
        <li>Don&apos;t try to see other people&apos;s matches or get into groups you weren&apos;t invited to.</li>
        <li>Don&apos;t try to overload, break or reverse-engineer the service.</li>
      </ul>
      <p>We may remove content or accounts that break these rules.</p>

      <h2>What you add is yours</h2>
      <p>
        Your wish lists, notes and group details belong to you. You let us store them and show them
        to the people in your groups, which is what the app is for. Deleting them, or your account,
        removes them, as described in the{" "}
        <Link className="text-link underline underline-offset-4" href="/privacy">
          privacy policy
        </Link>
        .
      </p>

      <h2>Changes and availability</h2>
      <p>
        The app is provided as it is, without guarantees that it will always be available or free of
        mistakes. We may change it, or stop running it. If we change these terms, we&apos;ll update
        the date at the top.
      </p>

      <h2>The law that applies</h2>
      <p>{legal.jurisdiction ? `These terms are governed by the laws of ${legal.jurisdiction}.` : <Blank field="jurisdiction" />}</p>

      <h2>Contact</h2>
      <p>{legal.contactEmail ?? <Blank field="contactEmail" />}</p>
    </LegalPage>
  );
}
