/**
 * Readers' Choice: Good News Story of 2026.
 *
 * Dates are America/Denver (Mountain Time). Change them here and nowhere else.
 * The page and the vote open at the start of OPEN (00:00).
 * The vote stays open through the end of CLOSE (23:59).
 * The winner and the top three appear at the start of RESULTS (00:00).
 * The day before OPEN, the page is not public.
 *
 * Finalists prefer the Year in Review picks, scored with that page's base
 * score and kept off by that page's content filter. Editor pins in
 * data/readers-choice-2026.json replace those picks. A pin cannot bring
 * back a story the filter rejected.
 *
 * Votes reuse the Good Neighbor store. The ballot id is separate from
 * YYYY-MM, so a monthly vote and this vote do not spend each other.
 * A dev server may pass ?asOf=YYYY-MM-DD or READERS_CHOICE_AS_OF.
 * Production ignores both.
 *
 * The 2026 ballot never went live, so there are no real votes. Leave
 * READERS_CHOICE_ENABLED false. While it is false the public phase stays
 * hidden: the page 404s, robots stay noindex, and the sitemap, homepage,
 * year-in-review callout, and story badges stay off. Calendar helpers still
 * describe the original December 15–31 window for tests.
 */
import {
  emptyYearInReviewConfig,
  storyInReviewYear,
  storyQualifiesForYear,
  yearInReviewBaseScore,
  yearInReviewBlockReason,
  type YearInReviewEditorConfig,
  type YearReviewStory,
} from "./year-in-review";
import { MOUNTAIN_TIME_ZONE, mountainDay } from "./weeks";
import { siteConfig } from "@/site.config";

export const READERS_CHOICE_YEAR = 2026;
export const READERS_CHOICE_PATH = "/readers-choice/2026";
export const READERS_CHOICE_TIME_ZONE = MOUNTAIN_TIME_ZONE;
export const READERS_CHOICE_OPEN = "2026-12-15";
export const READERS_CHOICE_CLOSE = "2026-12-29";
export const READERS_CHOICE_RESULTS = "2026-12-31";
export const READERS_CHOICE_FINALISTS = 10;
/** Storage bucket. Not a calendar month, so it cannot collide with Good Neighbor. */
export const READERS_CHOICE_BALLOT_KEY = "rc-2026";
export const READERS_CHOICE_BADGE = "Readers' Choice: Good News Story of 2026";
export const READERS_CHOICE_THANKS = "Thanks, your vote is in";
export const READERS_CHOICE_CLOSED = "Voting closed, winner announced Dec 31.";
export const READERS_CHOICE_SHARE_TEXT = "Readers' Choice: Good News Story of 2026";
export const READERS_CHOICE_SHARE_CAMPAIGN = "readers-choice-2026";
/**
 * Leave false. The ballot never collected votes, so a results page would
 * publish an empty winner. Flip this only after a real vote has run.
 */
export const READERS_CHOICE_ENABLED = false;

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export type ReadersChoicePhase = "hidden" | "open" | "closed" | "results";

export type ReadersChoiceEditorConfig = {
  pin: string[];
  exclude: string[];
  winner?: string;
};

export type ReadersChoicePools<T> = {
  /** Stories already chosen for the Year in Review month grid, best first when tied. */
  monthPicks: T[];
  /** Every story the Year in Review page lists. */
  listed: T[];
};

export type ReadersChoicePick<T> = T & { pinned: boolean; score: number };

export function readersChoiceChosenLine(siteName: string): string {
  return `Chosen by ${siteName} readers`;
}

export function readersChoiceDay(now = new Date(), requested?: string): string {
  if (process.env.NODE_ENV !== "production") {
    const fromRequest = requested && ISO_DAY.test(requested) ? requested : "";
    const env = (process.env.READERS_CHOICE_AS_OF || "").trim();
    const fromEnv = ISO_DAY.test(env) ? env : "";
    const day = fromRequest || fromEnv;
    if (day) return day;
  }
  return mountainDay(now);
}

/** A day the dev server is previewing, or "" on the real clock and in production. */
export function readersChoicePreviewDay(now = new Date(), requested?: string): string {
  if (process.env.NODE_ENV === "production") return "";
  const day = readersChoiceDay(now, requested);
  return day === mountainDay(now) ? "" : day;
}

export function readersChoicePhase(day: string): ReadersChoicePhase {
  if (!ISO_DAY.test(day) || day < READERS_CHOICE_OPEN) return "hidden";
  if (day <= READERS_CHOICE_CLOSE) return "open";
  if (day < READERS_CHOICE_RESULTS) return "closed";
  return "results";
}

export function readersChoicePublicPhase(day: string): ReadersChoicePhase {
  if (!READERS_CHOICE_ENABLED) return "hidden";
  return readersChoicePhase(day);
}

export function readersChoicePhaseOn(now = new Date(), requested?: string): ReadersChoicePhase {
  return readersChoicePublicPhase(readersChoiceDay(now, requested));
}

export function readersChoiceShareUrl(): string {
  const url = new URL(READERS_CHOICE_PATH, siteConfig.url);
  url.searchParams.set("utm_source", "share");
  url.searchParams.set("utm_campaign", READERS_CHOICE_SHARE_CAMPAIGN);
  return url.toString();
}

export function readersChoiceShareLinks(shareUrl: string, text: string): {
  copy: string;
  x: string;
  facebook: string;
  whatsapp: string;
} {
  return {
    copy: shareUrl,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`,
  };
}

/** First sentence, kept short enough to read as one line on the ballot. */
export function oneLineSummary(dek: string): string {
  const trimmed = dek.replace(/\s+/g, " ").trim();
  const sentence = trimmed.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? trimmed;
  if (sentence.length <= 160) return sentence;
  const cut = sentence.slice(0, 159);
  const space = cut.lastIndexOf(" ");
  const base = space > 80 ? cut.slice(0, space) : cut;
  return `${base.trimEnd()}…`;
}

function byScore<T extends YearReviewStory>(a: T, b: T): number {
  const score = yearInReviewBaseScore(b) - yearInReviewBaseScore(a);
  if (score) return score;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  if (featured) return featured;
  return a.slug.localeCompare(b.slug);
}

function reviewGate(exclude: string[]): YearInReviewEditorConfig {
  return { ...emptyYearInReviewConfig(), exclude };
}

/**
 * Winner and up to two runners-up. Nothing is named until the results day.
 * An editor winner leads. A story with no votes is not a runner-up.
 * Ties break toward the earlier story, then the slug.
 */
export function rankReadersChoice(
  finalists: { slug: string; date: string }[],
  counts: Record<string, number>,
  options: { phase: ReadersChoicePhase; editorWinner?: string },
): { winner?: string; ranking: string[] } {
  if (options.phase !== "results") return { ranking: [] };
  const ballot = new Set(finalists.map((item) => item.slug));
  const editor = options.editorWinner && ballot.has(options.editorWinner) ? options.editorWinner : undefined;
  const scored = finalists
    .filter((item) => (counts[item.slug] ?? 0) > 0 || item.slug === editor)
    .map((item) => ({ ...item, votes: counts[item.slug] ?? 0 }));
  scored.sort((a, b) => {
    if (editor) {
      if (a.slug === editor) return -1;
      if (b.slug === editor) return 1;
    }
    if (a.votes !== b.votes) return b.votes - a.votes;
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });
  if (!editor && scored.every((item) => item.votes <= 0)) return { ranking: [] };
  const ranking = scored.slice(0, 3).map((item) => item.slug);
  return { winner: ranking[0], ranking };
}

/**
 * Pins first. Then the Year in Review month cards, then the other stories
 * that page already lists, spread across months. The rest of the archive is
 * used only when that list cannot fill the ballot. A single month does not
 * take every remaining slot while another month on the list still has a story.
 */
export function selectReadersChoiceFinalists<T extends YearReviewStory>(
  stories: T[],
  pools: ReadersChoicePools<T>,
  config: ReadersChoiceEditorConfig,
  year = READERS_CHOICE_YEAR,
): { finalists: ReadersChoicePick<T>[]; errors: string[] } {
  const errors: string[] = [];
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const excluded = new Set(config.exclude);
  const gate = reviewGate(config.exclude);

  function problem(slug: string, label: string): string | undefined {
    const story = bySlug.get(slug);
    if (!story) return `${label}: ${slug} is not a published story.`;
    if (story.draft) return `${label}: ${slug} is a draft.`;
    if (!storyInReviewYear(story, year)) return `${label}: ${slug} is dated ${story.date}.`;
    const blocked = yearInReviewBlockReason(story);
    if (blocked) return `${label}: ${slug} is excluded by the content filter (${blocked}).`;
    return undefined;
  }

  const seenPin = new Set<string>();
  for (const slug of config.pin) {
    if (seenPin.has(slug)) errors.push(`pin: ${slug} is listed twice.`);
    seenPin.add(slug);
    if (excluded.has(slug)) errors.push(`pin: ${slug} is also excluded.`);
    const reason = problem(slug, "pin");
    if (reason) errors.push(reason);
  }
  if (config.pin.length > READERS_CHOICE_FINALISTS) {
    errors.push(`pin: list at most ${READERS_CHOICE_FINALISTS} stories.`);
  }

  const seenExclude = new Set<string>();
  for (const slug of config.exclude) {
    if (seenExclude.has(slug)) errors.push(`exclude: ${slug} is listed twice.`);
    seenExclude.add(slug);
    const reason = problem(slug, "exclude");
    if (reason) errors.push(reason);
  }

  const chosen: ReadersChoicePick<T>[] = [];

  function add(story: T, pinned: boolean): boolean {
    if (chosen.length >= READERS_CHOICE_FINALISTS) return false;
    if (chosen.some((item) => item.slug === story.slug)) return false;
    if (!storyQualifiesForYear(story, year, gate)) return false;
    chosen.push({ ...story, pinned, score: yearInReviewBaseScore(story) });
    return true;
  }

  for (const slug of config.pin) {
    const story = bySlug.get(slug);
    if (!story || problem(slug, "pin") || excluded.has(slug)) continue;
    add(story, true);
  }

  function fill(pool: T[], monthCap: number | undefined) {
    const ranked = pool.filter((story) => storyQualifiesForYear(story, year, gate)).sort(byScore);
    for (const story of ranked) {
      if (chosen.length >= READERS_CHOICE_FINALISTS) return;
      if (monthCap !== undefined) {
        const month = story.date.slice(0, 7);
        const used = chosen.filter((item) => item.date.slice(0, 7) === month).length;
        if (used >= monthCap) continue;
      }
      add(story, false);
    }
  }

  fill(pools.monthPicks, undefined);
  for (const cap of [1, 2, 3, 4]) fill(pools.listed, cap);
  fill(pools.listed, undefined);
  fill(stories, 1);
  fill(stories, 2);
  fill(stories, undefined);

  if (config.winner) {
    const reason = problem(config.winner, "winner");
    if (reason) errors.push(reason);
    else if (excluded.has(config.winner)) errors.push(`winner: ${config.winner} is excluded.`);
    else if (!chosen.some((item) => item.slug === config.winner)) {
      errors.push(`winner: ${config.winner} is not on the ballot. Pin it or clear the winner.`);
    }
  }

  return { finalists: chosen, errors };
}
