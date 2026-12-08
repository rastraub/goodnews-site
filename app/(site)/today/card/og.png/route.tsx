import { TOP5_CARD_CACHE_CONTROL } from "@/lib/http-cache";
import { renderTop5CardImage } from "@/lib/top5-card-image";
import { buildTop5Card } from "@/lib/top5-card";

// A literal, so the segment config stays valid. Matches TOP5_CARD_REVALIDATE_SECONDS.
export const revalidate = 3600;

/** 1200×630 link preview. Same five headlines as the portrait card, one line each. */
export async function GET(request: Request) {
  const requested = new URL(request.url).searchParams.get("date") ?? undefined;
  const card = buildTop5Card({ requested });
  const image = renderTop5CardImage("landscape", card.view);
  const headers = new Headers(image.headers);
  headers.set("Cache-Control", TOP5_CARD_CACHE_CONTROL);
  return new Response(image.body, { status: image.status, headers });
}
