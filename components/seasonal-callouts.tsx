import Link from "next/link";
import { genericSeasonalCallouts } from "@/lib/seasonal-callouts";
import type { HubSurface } from "@/data/seasonal-hubs";

/**
 * Date-windowed callouts for hubs that do not have their own banner component.
 * At most two callouts show on a surface. Custom banners keep their own markup.
 */
export function SeasonalCallouts({ surface }: { surface: HubSurface }) {
  const hubs = genericSeasonalCallouts(surface);
  if (!hubs.length) return null;
  return (
    <>
      {hubs.map((hub) => (
        <aside key={hub.slug} className="season-banner" aria-label={hub.title}>
          <div className="wrap">
            <p>
              <Link href={hub.path}>{hub.title}</Link>
              {hub.callout?.text ? `. ${hub.callout.text}` : null}
            </p>
          </div>
        </aside>
      ))}
    </>
  );
}
