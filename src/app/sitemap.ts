import type { MetadataRoute } from "next";
import { getSiteUrl, publicPages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return publicPages.map((page) => ({
    url: page.path === "/" ? base : `${base}${page.path}`,
    changeFrequency: page.path === "/" ? "monthly" : "yearly",
    priority: page.path === "/" ? 1 : 0.3,
  }));
}
