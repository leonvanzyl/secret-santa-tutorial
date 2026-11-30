import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque } from "next/font/google";
import { ThemeScript } from "@/components/theme-script";
import { Toaster } from "@/components/ui/toast";
import { getSiteUrl, siteDescription, siteName } from "@/lib/site";
import "./globals.css";

// Display: Bricolage Grotesque, with its width and optical-size axes for
// squashed, characterful headlines. Body: Atkinson Hyperlegible Next, chosen so
// everyone at the family table can read it. See DESIGN.md › Typography.
const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

const body = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  // Next has no metrics for this newer font, so it can't build a sized fallback.
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: siteName, template: `%s · ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
  openGraph: { type: "website", siteName, title: siteName, description: siteDescription },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Light is the default. The script applies a saved dark choice before the
    // first paint, so <html> can differ from the server's: the DOM wins.
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
