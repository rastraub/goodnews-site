import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";

export const alt = "100 good things for the 100th day of school";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgFrame kicker="100th day of school" title="100 good things" footer="Ten stories a day, from the archive" />,
    { ...size, fonts: ogFonts() },
  );
}
