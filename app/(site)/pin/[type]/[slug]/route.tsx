import { renderPinImage } from "@/lib/pin-card";
import { resolvePin } from "@/lib/pins";

export const runtime = "nodejs";

type Props = { params: Promise<{ type: string; slug: string }> };

export async function GET(_request: Request, { params }: Props) {
  const { type, slug } = await params;
  const pin = resolvePin(type, slug);
  if (!pin) {
    return new Response("Not found", {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }
  return renderPinImage(pin);
}
