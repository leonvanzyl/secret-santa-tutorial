import { ImageResponse } from "next/og";
import { OgCard, ogFonts, ogSize } from "@/lib/og";

export const alt = "Secret Santa: draw names, keep the surprise";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <OgCard
      kicker="Free for families, friends and teams"
      title="Draw names. Keep the surprise."
      detail="Start a group, share one link, and everyone sees only their own match."
    />,
    { ...size, fonts: await ogFonts() },
  );
}
