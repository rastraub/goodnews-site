import { activeHomepageBanner } from "@/lib/homepage-banner";
import {
  calloutActive,
  getSeasonalHubs,
  rankCallouts,
  type HubSurface,
  type SeasonalHub,
} from "@/data/seasonal-hubs";

/** A surface shows at most this many callouts. */
export const MAX_SEASONAL_CALLOUTS = 2;

/**
 * Callouts for one surface.
 * On the homepage, the exclusive winner stays the banner `activeHomepageBanner`
 * already picks, so November does not change. Alongside lines and hubs without
 * a custom banner fill the remaining slots by priority, then nearest event date.
 * Other surfaces rank every eligible callout that way.
 */
export function selectCallouts(surface: HubSurface, now = new Date()): SeasonalHub[] {
  const eligible = getSeasonalHubs().filter((hub) => hub.callout?.surfaces.includes(surface) && calloutActive(hub, now));
  if (surface !== "home") return rankCallouts(eligible, now).slice(0, MAX_SEASONAL_CALLOUTS);

  const winnerId = activeHomepageBanner(now);
  const winner = eligible.find((hub) => hub.callout?.placement !== "alongside" && hub.callout?.bannerId === winnerId);
  const rest = eligible.filter((hub) => hub !== winner && (hub.callout?.placement === "alongside" || !hub.callout?.bannerId));
  const picked = [winner, ...rankCallouts(rest, now)].filter((hub): hub is SeasonalHub => Boolean(hub));
  return picked.slice(0, MAX_SEASONAL_CALLOUTS);
}

/** Hubs the shared callout component should render. Custom banners render themselves. */
export function genericSeasonalCallouts(surface: HubSurface, now = new Date()): SeasonalHub[] {
  return selectCallouts(surface, now).filter((hub) => !hub.callout?.bannerId);
}

export function seasonalHubSelected(slug: string, surface: HubSurface = "home", now = new Date()): boolean {
  return selectCallouts(surface, now).some((hub) => hub.slug === slug);
}

/** Header links for hubs that set `navLabel`, while their callout window is open. */
export function seasonalNavLinks(now = new Date()): { href: string; label: string }[] {
  return getSeasonalHubs().flatMap((hub) => {
    if (!hub.navLabel || !hub.callout || !calloutActive(hub, now)) return [];
    return [{ href: hub.path, label: hub.navLabel }];
  });
}
