import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { SOLSTICE_TITLE, SOLSTICE_YEAR } from "@/lib/solstice";

export const alt = SOLSTICE_TITLE;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const kicker = year === String(SOLSTICE_YEAR) ? `December 21, ${SOLSTICE_YEAR}` : "Solstice";
  return new ImageResponse(
    <OgFrame kicker={kicker} title={SOLSTICE_TITLE} footer="Verified stories from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
