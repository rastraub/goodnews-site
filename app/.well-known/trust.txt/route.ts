import { FEED_CACHE_CONTROL } from "@/lib/http-cache";
import { renderTrustTxt } from "@/lib/trust-txt";

export const dynamic = "force-static";

export function GET() {
  return new Response(renderTrustTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
