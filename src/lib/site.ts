export const siteName = "Secret Santa";

export const siteDescription =
  "A free Secret Santa for families, friends and teams. Start a group, share one link, write wish lists and draw names. Everyone sees only their own match.";

/**
 * The address this deployment is reached on. Vercel provides it in production
 * and on previews; locally it's the dev server.
 */
export function getSiteUrl() {
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const preview = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (preview) return `https://${preview}`;
  return "http://localhost:3000";
}

/** The public pages, in one list: the sitemap and llms.txt both read it. */
export const publicPages = [
  { path: "/", title: "Secret Santa", description: siteDescription },
  {
    path: "/privacy",
    title: "Privacy policy",
    description: "What Secret Santa stores about you, who can see it, and how to delete it.",
  },
  {
    path: "/terms",
    title: "Terms",
    description: "The rules for using Secret Santa.",
  },
] as const;
