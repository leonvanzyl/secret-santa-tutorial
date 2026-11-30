import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

/**
 * Everyone may crawl the public pages, AI search and citation crawlers included.
 * Signed-in pages are left out because there's nothing there for a crawler.
 * Invite pages are deliberately NOT disallowed: they carry a noindex tag, and a
 * crawler (or a chat app building a preview) has to fetch the page to read it.
 */
export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/groups", "/settings", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
