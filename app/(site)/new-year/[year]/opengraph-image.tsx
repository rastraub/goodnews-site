import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { NEW_YEAR_TITLE, NEW_YEAR_YEAR } from "@/lib/new-year";

export const alt = NEW_YEAR_TITLE;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const kicker = year === String(NEW_YEAR_YEAR) ? `January 1, ${NEW_YEAR_YEAR}` : "New Year";
  return new ImageResponse(
    <OgFrame kicker={kicker} title={NEW_YEAR_TITLE} footer="Verified stories from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
