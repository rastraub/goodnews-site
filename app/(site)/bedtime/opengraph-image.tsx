import { ImageResponse } from "next/og";
import { bedtimeOgLines, tonightBedtime } from "@/lib/bedtime";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";
import { getPublishedStories } from "@/lib/stories";
import { mountainDay } from "@/lib/weeks";

export const alt = "Tonight's Good News";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  const lines = bedtimeOgLines(tonightBedtime(getPublishedStories(), mountainDay()), true);
  return new ImageResponse(<OgFrame kicker={lines.kicker} title={lines.title} footer={lines.footer} />, {
    ...size,
    fonts: ogFonts(),
  });
}
