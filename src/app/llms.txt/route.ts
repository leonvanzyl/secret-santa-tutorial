import { getSiteUrl, publicPages, siteDescription, siteName } from "@/lib/site";

/** A plain-text summary for AI assistants. A proposed convention, not a standard. */
export function GET() {
  const base = getSiteUrl();
  const body = [
    `# ${siteName}`,
    "",
    `> ${siteDescription}`,
    "",
    "Secret Santa is a free web app. People sign in with Google or with an email and password.",
    "An organiser starts a group with a spending limit and exchange date, and shares one invite",
    "link. Everyone who joins writes a wish list. The organiser can add couple rules (two people",
    "who won't draw each other) and then draws names. Each person sees only who they are buying",
    "for, plus that person's wish list.",
    "",
    "## Pages",
    "",
    ...publicPages.map((page) => `- [${page.title}](${base}${page.path === "/" ? "" : page.path}): ${page.description}`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
