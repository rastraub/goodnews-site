import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { SunMark } from "./brand";
import { ogFonts } from "./og";
import { fitPinTitle, PIN_HEIGHT, PIN_WIDTH, pinCacheControl, type PinRecord } from "./pins";
import { siteConfig } from "@/site.config";

const CREAM = "#FFFBF4";
const INK = "#1C2733";
const GOLD = "#C98612";

const PHOTO_HEIGHT = 900;

function Wordmark({ width }: { width: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginTop: "auto", width, gap: 16 }}>
      <SunMark size={52} />
      <div style={{ display: "flex", fontFamily: "Inter", fontSize: 34, fontWeight: 600, color: INK }}>{siteConfig.domain}</div>
    </div>
  );
}

function PinCopy({ title, subtitle, width }: { title: string; subtitle: string; width: number }) {
  const fitted = fitPinTitle(title);
  return (
    <div style={{ display: "flex", flexDirection: "column", width }}>
      <div style={{ display: "flex", color: GOLD, fontFamily: "Inter", fontSize: 28, fontWeight: 600, lineHeight: 1.25 }}>{subtitle}</div>
      <div
        style={{
          display: "flex",
          marginTop: 18,
          width,
          fontFamily: "Fraunces",
          fontSize: fitted.fontSize,
          fontWeight: 600,
          lineHeight: 1.08,
          letterSpacing: -0.5,
          color: INK,
        }}
      >
        {fitted.text}
      </div>
    </div>
  );
}

export function PinCard({ title, subtitle, photo }: { title: string; subtitle: string; photo?: string }) {
  if (photo) {
    return (
      <div style={{ width: PIN_WIDTH, height: PIN_HEIGHT, display: "flex", flexDirection: "column", background: CREAM }}>
        {/* next/og paints a bitmap. The story page still carries the photo credit. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" width={PIN_WIDTH} height={PHOTO_HEIGHT} style={{ width: PIN_WIDTH, height: PHOTO_HEIGHT, objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column", width: PIN_WIDTH, height: PIN_HEIGHT - PHOTO_HEIGHT, padding: "44px 64px 48px" }}>
          <PinCopy title={title} subtitle={subtitle} width={PIN_WIDTH - 128} />
          <Wordmark width={PIN_WIDTH - 128} />
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        width: PIN_WIDTH,
        height: PIN_HEIGHT,
        display: "flex",
        flexDirection: "column",
        background: CREAM,
        padding: "80px 72px 72px",
      }}
    >
      <PinCopy title={title} subtitle={subtitle} width={PIN_WIDTH - 144} />
      <Wordmark width={PIN_WIDTH - 144} />
    </div>
  );
}

function insidePublic(publicPath: string): string | undefined {
  const root = path.resolve(process.cwd(), "public");
  const absolute = path.resolve(root, publicPath.replace(/^\/+/, ""));
  if (absolute !== root && !absolute.startsWith(root + path.sep)) return undefined;
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) return undefined;
  return absolute;
}

/** JPEG data URL sized for the pin. WebP og:image files are transcoded. A failure drops the photo. */
export async function pinPhotoDataUrl(publicPath: string): Promise<string | undefined> {
  const absolute = insidePublic(publicPath);
  if (!absolute) return undefined;
  try {
    const jpeg = await sharp(absolute, { failOn: "none" })
      .rotate()
      .resize(PIN_WIDTH, PHOTO_HEIGHT, { fit: "cover", position: "centre" })
      .jpeg({ quality: 78 })
      .toBuffer();
    if (jpeg.length < 2000) return undefined;
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export async function renderPinImage(pin: PinRecord): Promise<Response> {
  const photo = pin.photo ? await pinPhotoDataUrl(pin.photo.path) : undefined;
  return new ImageResponse(<PinCard title={pin.imageTitle} subtitle={pin.subtitle} photo={photo} />, {
    width: PIN_WIDTH,
    height: PIN_HEIGHT,
    fonts: ogFonts(),
    headers: {
      "Cache-Control": pinCacheControl(pin),
      "X-Robots-Tag": "noindex",
    },
  });
}
