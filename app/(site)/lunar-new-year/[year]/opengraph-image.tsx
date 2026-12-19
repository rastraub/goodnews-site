import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { LUNAR_NEW_YEAR_TITLE, LUNAR_NEW_YEAR_YEAR } from "@/lib/lunar-new-year";

export const alt = LUNAR_NEW_YEAR_TITLE;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const kicker = year === String(LUNAR_NEW_YEAR_YEAR) ? `February 6, ${LUNAR_NEW_YEAR_YEAR}` : "Lunar New Year";
  return new ImageResponse(
    <OgFrame kicker={kicker} title={LUNAR_NEW_YEAR_TITLE} footer="Verified stories from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
