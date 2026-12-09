import { ImageResponse } from "next/og";
import { getInvitePreview } from "@/lib/groups";
import { OgCard, ogFonts, ogSize } from "@/lib/og";

export const alt = "An invitation to a Secret Santa group";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const invite = await getInvitePreview((await params).code);
  const title = invite ? `Join ${invite.name}` : "Join a Secret Santa";
  const detail = invite
    ? `${invite.organizerName} invited you. ${invite.memberCount} ${invite.memberCount === 1 ? "person has" : "people have"} joined so far.`
    : "Sign in with Google or your email, add a wish list, and wait for the draw.";
  return new ImageResponse(
    <OgCard
      kicker="You're invited"
      title={title.length > 48 ? `${title.slice(0, 45)}…` : title}
      detail={detail}
      to="You"
      from={invite?.organizerName.split(" ")[0] ?? "Secret Santa"}
    />,
    { ...size, fonts: await ogFonts() },
  );
}
