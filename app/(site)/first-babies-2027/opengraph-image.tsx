import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";

export const alt = "Welcome to the World: First Babies of 2027";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgFrame kicker="January 1, 2027" title="First Babies of 2027" footer="One card for each state" />,
    { ...size, fonts: ogFonts() },
  );
}
