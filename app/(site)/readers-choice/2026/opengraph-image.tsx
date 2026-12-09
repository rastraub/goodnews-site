import { ImageResponse } from "next/og";
import { OgFrame, ogFonts, ogSize } from "@/lib/og";

export const alt = "Readers' Choice: Good News Story of 2026";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<OgFrame kicker="Reader vote" title="Readers' Choice" footer="Good News Story of 2026" />, {
    ...size,
    fonts: ogFonts(),
  });
}
