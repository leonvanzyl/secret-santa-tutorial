import { ImageResponse } from "next/og";
import { OgCard, ogFonts, ogSize } from "@/lib/og";

export const alt = "Secret Santa: who did you get?";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <OgCard
      kicker="Secret Santa for families, friends and teams"
      title="Who did you get?"
      detail="Start a group, drop one link in the chat, and the hat does the drawing."
      to="Gran"
      from="Secret Santa"
    />,
    { ...size, fonts: await ogFonts() },
  );
}
