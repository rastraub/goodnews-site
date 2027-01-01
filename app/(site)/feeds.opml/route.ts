import { FEED_CACHE_CONTROL } from "@/lib/http-cache";
import { OPML_CONTENT_TYPE, renderCatalogOpml } from "@/lib/opml";

export const dynamic = "force-static";

export function GET() {
  return new Response(renderCatalogOpml(), {
    headers: {
      "Content-Type": OPML_CONTENT_TYPE,
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
