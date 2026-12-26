import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { isMlkEdition, mlkDayDateLabel, mlkEdition } from "@/lib/mlk-day";

export const alt = "MLK Day of Service 2027: A Day On, Not a Day Off";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const editionYear = Number(year);
  const edition = isMlkEdition(editionYear) ? mlkEdition(editionYear) : undefined;
  const kicker = edition ? `MLK Day of Service ${edition.year}` : "MLK Day of Service";
  const footer = edition ? mlkDayDateLabel(edition.date) : "Verified stories from the archive";
  return new ImageResponse(<OgFrame kicker={kicker} title="A Day On, Not a Day Off" footer={footer} />, {
    ...size,
    fonts: ogFonts(),
  });
}
