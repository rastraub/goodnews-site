import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";

export const alt = "Building Up Communities: Good News for Black History Month 2027";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgFrame kicker="Black History Month 2027" title="Building Up Communities" footer="February 1–28 · stories from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
