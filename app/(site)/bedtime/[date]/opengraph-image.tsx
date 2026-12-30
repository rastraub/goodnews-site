import { ImageResponse } from "next/og";
import { bedtimeNight, bedtimeOgLines } from "@/lib/bedtime";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { getPublishedStories } from "@/lib/stories";
import { mountainDay } from "@/lib/weeks";

export const alt = "Tonight's Good News";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const lines = bedtimeOgLines(bedtimeNight(date, getPublishedStories(), mountainDay()));
  return new ImageResponse(<OgFrame kicker={lines.kicker} title={lines.title} footer={lines.footer} />, {
    ...size,
    fonts: ogFonts(),
  });
}
