import { FEED_CACHE_CONTROL } from "@/lib/http-cache";
import { OPML_CONTENT_TYPE, parseStateOpmlBundle, renderStateOpml } from "@/lib/opml";
import { STATES } from "@/lib/states";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ bundle: string }> };

export function generateStaticParams() {
  return STATES.map((state) => ({ bundle: `${state.slug}.opml` }));
}

export async function GET(_request: Request, { params }: Props) {
  const { bundle } = await params;
  const slug = parseStateOpmlBundle(bundle);
  const xml = slug ? renderStateOpml(slug) : undefined;
  if (!xml) return new Response("Not found", { status: 404 });
  return new Response(xml, {
    headers: {
      "Content-Type": OPML_CONTENT_TYPE,
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
