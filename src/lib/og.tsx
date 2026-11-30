import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brand } from "@/lib/brand";

export const ogSize = { width: 1200, height: 630 };

/** The app's fonts for preview images. Image rendering can't use next/font, so the files are vendored. */
export async function ogFonts() {
  const [display, body] = await Promise.all([
    readFile(join(process.cwd(), "assets/bricolage-grotesque-latin-800-normal.woff")),
    readFile(join(process.cwd(), "assets/atkinson-hyperlegible-next-latin-400-normal.woff")),
  ]);
  return [
    { name: "Bricolage Grotesque", data: display, weight: 800 as const, style: "normal" as const },
    { name: "Atkinson Hyperlegible Next", data: body, weight: 400 as const, style: "normal" as const },
  ];
}

/**
 * The shared preview card: the pine stage with a big headline, and a kraft
 * gift tag hanging on the right, addressed `to` someone `from` someone.
 */
export function OgCard({
  kicker,
  title,
  detail,
  to,
  from,
}: {
  kicker: string;
  title: string;
  detail: string;
  to: string;
  from: string;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: brand.stage,
        backgroundImage: `radial-gradient(ellipse 70% 80% at 30% 100%, ${brand.stageGlow}, ${brand.stage})`,
        color: brand.onDark,
        fontFamily: "Atkinson Hyperlegible Next",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontFamily: "Bricolage Grotesque" }}>
          <div style={{ width: 22, height: 22, borderRadius: 9999, backgroundColor: brand.primary }} />
          Secret Santa
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, color: brand.onDarkMuted }}>{kicker}</div>
          <div style={{ fontSize: 92, fontFamily: "Bricolage Grotesque", lineHeight: 0.95, letterSpacing: -3 }}>{title}</div>
          <div style={{ fontSize: 30, lineHeight: 1.35, color: brand.onDarkMuted }}>{detail}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -64, transform: "rotate(-4deg)" }}>
        <div style={{ width: 3, height: 110, backgroundColor: brand.twine }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 290,
            padding: "64px 28px 28px",
            borderRadius: 18,
            backgroundColor: brand.kraft,
            color: brand.kraftInk,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 18,
              left: 127,
              width: 36,
              height: 36,
              borderRadius: 9999,
              backgroundColor: brand.stage,
              border: `6px solid ${brand.gold}`,
            }}
          />
          <div style={{ fontSize: 26 }}>To:</div>
          <div style={{ fontSize: 54, fontFamily: "Bricolage Grotesque", lineHeight: 1, letterSpacing: -1.5 }}>{to}</div>
          <div style={{ display: "flex", marginTop: 22, paddingTop: 16, borderTop: `3px dashed ${brand.twine}`, fontSize: 24 }}>{`From: ${from}`}</div>
        </div>
      </div>
    </div>
  );
}
