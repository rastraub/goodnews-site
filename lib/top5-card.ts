/**
 * Shareable image of Today's Top 5.
 *
 * The current edition uses `getTop5`, the same five stories as the homepage,
 * the latest daily briefing, and the daily email. An earlier archive day uses
 * `selectWebStoryStories`, the per-day selector the briefing uses once ranks
 * have moved on. Ranks are unique across the archive, so only the current
 * edition still has them.
 *
 * `?date=YYYY-MM-DD` renders a past day that still has five stories. An invalid
 * date, a future date, or a day with fewer than five stories falls back to today.
 *
 * Story dates are the morning publication calendar in America/Denver. The card
 * prints that edition date, not a clock time.
 */
import { latestEditionDate } from "./briefing";
import { largePrintPlace } from "./large-print";
import { absoluteUrl } from "./seo";
import { getPublishedStories, getTop5, type Story } from "./stories";
import { selectWebStoryStories } from "./web-stories";
import { mountainDay, parseIsoDate } from "./weeks";
import { siteConfig } from "@/site.config";

export const TOP5_CARD_PATH = "/today/card";
export const TOP5_CARD_IMAGE_PATH = "/today/card.png";
export const TOP5_CARD_OG_PATH = "/today/card/og.png";

export const TOP5_CARD_WIDTH = 1080;
export const TOP5_CARD_HEIGHT = 1350;

/** Long enough for two lines of the portrait headline face. Longer titles gain an ellipsis. */
export const TOP5_CARD_HEADLINE_MAX = 100;
/** One line on the 1200×630 link-preview card. The face also clips with an ellipsis. */
export const TOP5_CARD_OG_HEADLINE_MAX = 72;
export const TOP5_CARD_PLACE_MAX = 42;
export const TOP5_CARD_OG_PLACE_MAX = 32;

export const TOP5_CARD_TITLE = "Today's Top 5 good news";
export const TOP5_CARD_PAGE_TITLE = "Today's Top 5 in one image";
export const TOP5_CARD_EMAIL_LINE = "Get the Top 5 by email";

/** The morning edition publishes around 3:00 a.m. Mountain. Recheck within an hour. */
export const TOP5_CARD_REVALIDATE_SECONDS = 60 * 60;

const SMALL_WORD = /^(?:a|an|the|and|or|but|of|in|on|to|for|with|from|at|by)$/i;

export type Top5CardLine = {
  title: string;
  ogTitle: string;
  place: string;
  ogPlace: string;
};

export type Top5CardView = {
  name: string;
  dateLabel: string;
  title: string;
  lines: Top5CardLine[];
  readLine: string;
  emailLine: string;
};

export type Top5CardModel = {
  date: string;
  dateLabel: string;
  /** A `date` query was present. Those URLs stay out of the index. */
  query: boolean;
  /** The query was not a usable archive day, so the card is today's. */
  fallback: boolean;
  /** A past archive day, not the current edition. */
  archive: boolean;
  stories: Story[];
  view: Top5CardView;
  alt: string;
  description: string;
  pageTitle: string;
  sharePath: string;
  imagePath: string;
  ogPath: string;
  filename: string;
  blurb: string;
  shareUrl: string;
  whatsAppUrl: string;
};

export function top5CardReadLine(): string {
  return `Read them all free at ${siteConfig.domain}`;
}

export function top5CardDateLabel(iso: string): string {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(parts.y, parts.m - 1, parts.d)));
}

/** Keep a headline on a fixed number of lines. Words are not cut in the middle. */
export function fitCardHeadline(title: string, maxChars: number): string {
  const clean = title.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  let slice = clean.slice(0, Math.max(1, maxChars));
  const space = slice.lastIndexOf(" ");
  if (space >= Math.ceil(maxChars * 0.55)) slice = slice.slice(0, space);
  let words = slice.trim().split(/\s+/).filter(Boolean);
  while (words.length > 2 && SMALL_WORD.test(words[words.length - 1] ?? "")) words = words.slice(0, -1);
  const base = words.join(" ").replace(/[.,;:!?—–-]+$/u, "").trim();
  return base ? `${base}…` : "…";
}

export function top5CardShareUrl(path: string): string {
  const url = new URL(absoluteUrl(path));
  url.searchParams.set("utm_source", "groupchat");
  url.searchParams.set("utm_medium", "share");
  url.searchParams.set("utm_campaign", "top5-card");
  return url.toString();
}

export function top5CardWhatsAppUrl(shareUrl: string, line: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${line} ${shareUrl}`)}`;
}

export function top5CardAlt(dateLabel: string, lines: { title: string; place: string }[]): string {
  const items = lines.map((line, index) => `${index + 1}. ${line.title}, ${line.place}`).join(" ");
  return `${TOP5_CARD_TITLE} for ${dateLabel}. ${items}`;
}

export function top5CardDescription(): string {
  return `Save or share today's five good-news headlines from ${siteConfig.name} as one image.`;
}

export function toTop5CardView(dateLabel: string, lines: { title: string; place: string }[]): Top5CardView {
  return {
    name: siteConfig.name,
    dateLabel,
    title: TOP5_CARD_TITLE,
    readLine: top5CardReadLine(),
    emailLine: TOP5_CARD_EMAIL_LINE,
    lines: lines.map((line) => ({
      title: fitCardHeadline(line.title, TOP5_CARD_HEADLINE_MAX),
      ogTitle: fitCardHeadline(line.title, TOP5_CARD_OG_HEADLINE_MAX),
      place: fitCardHeadline(line.place, TOP5_CARD_PLACE_MAX),
      ogPlace: fitCardHeadline(line.place, TOP5_CARD_OG_PLACE_MAX),
    })),
  };
}

export function firstQueryValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function editionStories(date: string, eligible: Story[], current: string): Story[] {
  if (date === current) return getTop5(eligible).slice(0, 5);
  return selectWebStoryStories(eligible.filter((story) => story.date === date)).slice(0, 5);
}

export function buildTop5Card(options?: {
  requested?: string;
  stories?: Story[];
  today?: string;
}): Top5CardModel {
  const today = options?.today ?? mountainDay();
  const published = (options?.stories ?? getPublishedStories()).filter((story) => !story.draft);
  const eligible = published.filter((story) => story.date <= today);
  const current = latestEditionDate(eligible, today) ?? today;
  const todayStories = editionStories(current, eligible, current);
  const requested = options?.requested?.trim() ?? "";
  const query = requested.length > 0;

  let date = current;
  let stories = todayStories;
  let fallback = false;

  if (query) {
    const parsed = parseIsoDate(requested);
    const inArchive = Boolean(parsed) && requested <= today && eligible.some((story) => story.date === requested);
    if (!parsed || !inArchive) {
      fallback = true;
    } else if (requested !== current) {
      const picked = editionStories(requested, eligible, current);
      if (picked.length < 5) fallback = true;
      else {
        date = requested;
        stories = picked;
      }
    }
  }

  const archive = date !== current;
  const dateLabel = top5CardDateLabel(date);
  const placed = stories.map((story) => ({ title: story.title, place: largePrintPlace(story) }));
  const sharePath = archive ? `${TOP5_CARD_PATH}?date=${date}` : TOP5_CARD_PATH;
  const imagePath = archive ? `${TOP5_CARD_IMAGE_PATH}?date=${date}` : TOP5_CARD_IMAGE_PATH;
  const ogPath = archive ? `${TOP5_CARD_OG_PATH}?date=${date}` : TOP5_CARD_OG_PATH;
  const blurb = archive ? `Top 5 good news for ${dateLabel}` : TOP5_CARD_TITLE;
  const shareUrl = top5CardShareUrl(sharePath);

  return {
    date,
    dateLabel,
    query,
    fallback,
    archive,
    stories,
    view: toTop5CardView(dateLabel, placed),
    alt: top5CardAlt(dateLabel, placed),
    description: top5CardDescription(),
    pageTitle: archive ? `Top 5 good news for ${dateLabel}` : TOP5_CARD_PAGE_TITLE,
    sharePath,
    imagePath,
    ogPath,
    filename: `top-5-${date}.png`,
    blurb,
    shareUrl,
    whatsAppUrl: top5CardWhatsAppUrl(shareUrl, blurb),
  };
}
