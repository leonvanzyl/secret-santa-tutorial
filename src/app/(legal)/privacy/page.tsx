import type { Metadata } from "next";
import Link from "next/link";
import { Blank } from "@/components/legal-blank";
import { legal } from "@/lib/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Secret Santa stores about you, who can see it, and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        {legal.appName} is run by {legal.entity ?? <Blank field="entity" />}. This page explains what
        the app keeps about you, who can see it, and how to take it back. It is short because the
        app is small.
      </p>

      <h2>What we keep</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your name, email address and profile picture, which Google
          shares with us when you sign in with Google (we never see your Google password). If you
          make an account with an email and password instead, we keep the name and email you type,
          and your password only as a one-way hash, so nobody can read it back, us included.
        </li>
        <li>
          <strong>Your groups:</strong> the groups you start or join, with their name, spending limit,
          exchange date and note.
        </li>
        <li>
          <strong>Your wish lists:</strong> what you add, including any links and notes.
        </li>
        <li>
          <strong>Couple rules and matches:</strong> which pairs won&apos;t draw each other, and, once
          names are drawn, who you&apos;re buying for.
        </li>
        <li>
          <strong>Where you&apos;re signed in:</strong> for each signed-in device, its IP address and
          browser details, so you can see your devices and sign them out.
        </li>
        <li>
          <strong>An activity log:</strong> a record of actions such as starting a group or drawing
          names, so the app&apos;s owner can see what happened. It never records who drew whom.
        </li>
      </ul>

      <h2>Who can see it</h2>
      <ul>
        <li>
          People in your group see the group&apos;s details, everyone&apos;s names and pictures, the
          wish lists, and the couple rules.
        </li>
        <li>
          <strong>Only you see who you&apos;re buying for.</strong> Not the organiser, and not the
          app&apos;s owner: no screen in the app shows anyone else&apos;s match.
        </li>
        <li>
          The app&apos;s owner can see totals and the activity log on an admin page, but not your
          match.
        </li>
        <li>Nobody outside your groups sees any of it. We don&apos;t sell or share your data.</li>
      </ul>

      <h2>Where it lives</h2>
      <p>
        The app runs on Vercel, and its database is a Postgres database hosted by Neon. You sign in
        with Google or with your own email and password. Data travels between your browser and the
        app encrypted (HTTPS).
      </p>

      <h2>Cookies</h2>
      <p>
        We set one cookie to keep you signed in, plus short-lived ones while Google sign-in
        completes. There are no analytics, advertising or tracking cookies, which is why
        there&apos;s no cookie banner.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>
          Change your name in <Link className="text-link underline underline-offset-4" href="/settings">settings</Link>.
        </li>
        <li>
          Download a copy of your data from{" "}
          <Link className="text-link underline underline-offset-4" href="/settings/account">
            Settings → Account
          </Link>
          .
        </li>
        <li>
          Sign other devices out from{" "}
          <Link className="text-link underline underline-offset-4" href="/settings/security">
            Where you&apos;re signed in
          </Link>
          .
        </li>
        <li>
          Delete your account from Settings → Account. It happens straight away and can&apos;t be
          undone. Your wish lists go with it, groups you organise are deleted for everyone in them,
          and where names were already drawn the draw is cancelled. Activity log entries stay, but no
          longer show your name.
        </li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Until you delete it, or the group it belongs to is deleted. There is no automatic expiry.
      </p>

      <h2>Contact</h2>
      <p>
        Questions or requests about your data: {legal.contactEmail ?? <Blank field="contactEmail" />}.
      </p>
    </LegalPage>
  );
}
