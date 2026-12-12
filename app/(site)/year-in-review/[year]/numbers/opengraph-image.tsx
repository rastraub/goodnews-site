import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { YEAR_NUMBERS_YEAR } from "@/lib/year-numbers";
import { isYearInReviewEdition } from "@/lib/year-in-review";

export const alt = "2026 Good News by the Numbers";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  const editionYear = Number(year);
  const kicker = isYearInReviewEdition(editionYear) ? `Good news ${editionYear}` : "Good news";
  const title = editionYear === YEAR_NUMBERS_YEAR ? "Good News by the Numbers" : "Year in Review";
  return new ImageResponse(
    <OgFrame kicker={kicker} title={title} footer="Sourced figures from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
