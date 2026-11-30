"use client";

import { themeScript } from "@/lib/theme";

/**
 * Applies a saved dark choice before the first paint. It runs while the HTML
 * is parsed; on the client it renders as text/plain, so React doesn't warn
 * about rendering a script. See the Next.js guide "Preventing flash before
 * hydration".
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
