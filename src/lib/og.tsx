import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brand } from "@/lib/brand";

export const ogSize = { width: 1200, height: 630 };

/** Poppins for preview images. Image rendering can't use next/font, so the files are vendored. */
export async function ogFonts() {
  const [regular, semibold] = await Promise.all([
    readFile(join(process.cwd(), "assets/poppins-latin-400-normal.woff")),
    readFile(join(process.cwd(), "assets/poppins-latin-600-normal.woff")),
  ]);
  return [
    { name: "Poppins", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Poppins", data: semibold, weight: 600 as const, style: "normal" as const },
  ];
}

/** The shared preview card: a candy-cane stripe, a kicker, a headline and a line of detail. */
export function OgCard({ kicker, title, detail }: { kicker: string; title: string; detail: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: brand.background,
        color: brand.foreground,
        fontFamily: "Poppins",
      }}
    >
      <div
        style={{
          height: 28,
          width: "100%",
          backgroundImage: `repeating-linear-gradient(135deg, ${brand.primary} 0 40px, ${brand.background} 40px 80px)`,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 24, padding: "0 80px" }}>
        <div style={{ fontSize: 34, color: brand.secondaryForeground, fontWeight: 600 }}>{kicker}</div>
        <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 34, color: brand.mutedForeground }}>{detail}</div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "0 80px 56px",
          fontSize: 32,
          fontWeight: 600,
          color: brand.primary,
        }}
      >
        Secret Santa
      </div>
    </div>
  );
}
