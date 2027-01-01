import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { isRakEdition, rakDayDateLabel, rakEdition } from "@/lib/rak-day";

export const alt = "Random Acts of Kindness Day 2027";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const editionYear = Number(year);
  const edition = isRakEdition(editionYear) ? rakEdition(editionYear) : undefined;
  const kicker = edition ? `Random Acts of Kindness Day ${edition.year}` : "Random Acts of Kindness Day";
  const footer = edition ? rakDayDateLabel(edition.date) : "Verified stories from the archive";
  return new ImageResponse(<OgFrame kicker={kicker} title="50 States of Kindness" footer={footer} />, {
    ...size,
    fonts: ogFonts(),
  });
}
