import fs from "fs";
import path from "path";
import { ADVENT_PATH } from "../lib/advent";
import { CALENDAR_HUBS } from "../lib/calendar-path";
import { FIRST_RESPONDERS_DAY_PATH } from "../lib/first-responders-day";
import { GIVING_TUESDAY_PATH } from "../lib/giving-tuesday";
import { activeHomepageBanner } from "../lib/homepage-banner";
import { selectCallouts } from "../lib/seasonal-callouts";
import { TABLE_TALK_PATH } from "../lib/table-talk";
import { THANKS_PATH } from "../lib/thanks";
import { VETERANS_DAY_PATH } from "../lib/veterans-day";
import { WORLD_KINDNESS_DESCRIPTION, WORLD_KINDNESS_PATH } from "../lib/world-kindness-day";
import { YEAR_IN_REVIEW_EDITIONS, yearInReviewPath } from "../lib/year-in-review";
import {
  HUB_SURFACES,
  HUB_TIME_ZONES,
  getSeasonalHubs,
  type HubSurface,
  type SeasonalHub,
} from "../data/seasonal-hubs";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_DAY = /^\d{2}-\d{2}$/;
const SURFACES = new Set<string>(HUB_SURFACES);
const ZONES = new Set<string>(HUB_TIME_ZONES);
const FREQUENCIES = new Set(["daily", "weekly", "monthly", "yearly"]);

function isRealDate(value: string): boolean {
  const iso = value.length === 5 ? `2024-${value}` : value;
  if (!ISO.test(iso)) return false;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function pagePatterns(): RegExp[] {
  const root = path.join(process.cwd(), "app");
  const patterns: RegExp[] = [];
  function walk(dir: string, segments: string[]) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const group = entry.name.startsWith("(") && entry.name.endsWith(")");
        walk(full, group ? segments : [...segments, entry.name]);
        continue;
      }
      if (entry.name !== "page.tsx") continue;
      const source = segments.map((segment) => {
        const dynamic = /^\[(\.\.\.)?([^\]]+)\]$/.exec(segment);
        if (!dynamic) return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return dynamic[1] ? ".+" : "[^/]+";
      });
      patterns.push(new RegExp(`^/${source.join("/")}$`));
    }
  }
  walk(root, []);
  return patterns;
}

function windowOrder(hub: SeasonalHub): string | undefined {
  const callout = hub.callout;
  if (!callout) return undefined;
  const recurring = Boolean(callout.recurring || callout.start.length === 5);
  if (recurring) {
    if (!MONTH_DAY.test(callout.start) || !MONTH_DAY.test(callout.end)) {
      return `${hub.slug} recurring window must use MM-DD dates.`;
    }
    if (callout.end < callout.start) return `${hub.slug} callout ends before it starts.`;
    return undefined;
  }
  if (!ISO.test(callout.start) || !ISO.test(callout.end)) return `${hub.slug} callout dates must be YYYY-MM-DD.`;
  if (callout.end < callout.start) return `${hub.slug} callout ends before it starts.`;
  return undefined;
}

const PATHS: Record<string, string> = {
  "veterans-day": VETERANS_DAY_PATH,
  "world-kindness-day": WORLD_KINDNESS_PATH,
  "giving-tuesday": GIVING_TUESDAY_PATH,
  "first-responders-day": FIRST_RESPONDERS_DAY_PATH,
  thanks: THANKS_PATH,
  "table-talk": TABLE_TALK_PATH,
  advent: ADVENT_PATH,
  "year-in-review": yearInReviewPath(2026),
};

export function assertSeasonalHubs(): void {
  const hubs = getSeasonalHubs();
  if (!hubs.length) throw new Error("The seasonal hub registry is empty.");
  const slugs = new Set<string>();
  const paths = new Set<string>();
  const calendarIds = new Set<string>(["kindness", "neighbor"]);
  const patterns = pagePatterns();

  for (const hub of hubs) {
    if (!hub.slug || slugs.has(hub.slug)) throw new Error(`Duplicate or blank seasonal hub slug: ${hub.slug}`);
    slugs.add(hub.slug);
    if (!hub.path.startsWith("/") || paths.has(hub.path)) throw new Error(`Duplicate or bad seasonal hub path: ${hub.path}`);
    paths.add(hub.path);
    if (!patterns.some((pattern) => pattern.test(hub.path))) {
      throw new Error(`${hub.slug} registers ${hub.path}, but no page.tsx matches that path.`);
    }
    if (!ISO.test(hub.eventDate) || !isRealDate(hub.eventDate)) throw new Error(`${hub.slug} has a bad event date.`);
    if (!hub.title.trim() || !hub.description.trim()) throw new Error(`${hub.slug} needs a title and a description.`);
    if (typeof hub.llms !== "boolean") throw new Error(`${hub.slug} must set llms to true or false.`);
    if (hub.llmsSection && hub.llmsSection !== "latest" && hub.llmsSection !== "classroom") {
      throw new Error(`${hub.slug} has a bad llms section.`);
    }
    if (hub.sitemap) {
      if (!FREQUENCIES.has(hub.sitemap.changeFrequency)) throw new Error(`${hub.slug} has a bad sitemap frequency.`);
      if (!(hub.sitemap.priority >= 0 && hub.sitemap.priority <= 1)) throw new Error(`${hub.slug} sitemap priority must be from 0 to 1.`);
    }
    if (hub.calendar) {
      if (calendarIds.has(hub.calendar.id)) throw new Error(`Duplicate calendar hub id ${hub.calendar.id}.`);
      calendarIds.add(hub.calendar.id);
      if (!hub.calendar.label.trim()) throw new Error(`${hub.slug} calendar label is empty.`);
    }
    const order = windowOrder(hub);
    if (order) throw new Error(order);
    if (hub.callout) {
      if (!isRealDate(hub.callout.start) || !isRealDate(hub.callout.end)) throw new Error(`${hub.slug} has a bad callout date.`);
      if (!hub.callout.surfaces.length) throw new Error(`${hub.slug} callout needs a surface.`);
      for (const surface of hub.callout.surfaces) {
        if (!SURFACES.has(surface)) throw new Error(`${hub.slug} uses an unknown surface ${surface}.`);
      }
      if (!Number.isFinite(hub.callout.priority)) throw new Error(`${hub.slug} priority must be a number.`);
      if (hub.callout.timeZone && !ZONES.has(hub.callout.timeZone)) throw new Error(`${hub.slug} uses an unknown time zone.`);
      if (!hub.callout.text.trim()) throw new Error(`${hub.slug} callout text is empty.`);
    }
    const expected = PATHS[hub.slug];
    if (expected && hub.path !== expected) throw new Error(`${hub.slug} path ${hub.path} drifted from ${expected}.`);
  }

  const kindness = hubs.find((hub) => hub.slug === "world-kindness-day");
  if (kindness?.description !== WORLD_KINDNESS_DESCRIPTION) {
    throw new Error("The World Kindness Day registry description should match the llms.txt sentence.");
  }

  const review = hubs.find((hub) => hub.slug === "year-in-review");
  const edition = YEAR_IN_REVIEW_EDITIONS.find((item) => item.year === 2026);
  if (!review?.callout || !edition || review.callout.start !== edition.publishOn || review.callout.end !== edition.promoThrough) {
    throw new Error("The year-in-review callout should match the edition promo window.");
  }

  for (const id of ["veterans", "giving", "thanks", "table-talk", "world-kindness", "responders", "advent"] as const) {
    const fromCalendar = CALENDAR_HUBS[id];
    const fromRegistry = hubs.find((hub) => hub.calendar?.id === id);
    if (!fromCalendar || !fromRegistry || fromCalendar.path !== fromRegistry.path || fromCalendar.label !== fromRegistry.calendar?.label) {
      throw new Error(`Calendar hub ${id} should come from the seasonal registry.`);
    }
  }

  const surfaces: HubSurface[] = ["home", "kids", "world", "classroom"];
  for (const iso of ["2026-10-25T19:00:00Z", "2026-11-11T19:00:00Z", "2026-11-24T19:00:00Z", "2026-12-01T19:00:00Z", "2026-12-17T19:00:00Z"]) {
    const now = new Date(iso);
    for (const surface of surfaces) {
      const picked = selectCallouts(surface, now);
      if (picked.length > 2) throw new Error(`${surface} showed ${picked.length} callouts on ${iso}.`);
    }
    const winner = activeHomepageBanner(now);
    const home = selectCallouts("home", now);
    if (winner && !home.some((hub) => hub.callout?.bannerId === winner)) {
      throw new Error(`Homepage callouts on ${iso} dropped the live banner ${winner}.`);
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    assertSeasonalHubs();
    console.log(`Validated ${getSeasonalHubs().length} seasonal hubs.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
