/**
 * Tonight's Good News. One gentle story for a grown-up to read at bedtime.
 *
 * The night is the America/Denver calendar date, the same clock as the morning
 * edition. The pool is published kid-friendly stories that pass an extra-gentle
 * filter. A night picks one story. The same date always picks the same story,
 * and a story is not used again for 60 nights. Editors can pin a date to a slug
 * or exclude a slug in data/bedtime-pins.json. A pin cannot put a blocked story
 * back, and it cannot repeat a story inside the 60-night gap.
 *
 * The words on the page are the story's kid summary, or the dek when a summary
 * is missing. The pillow question is a generic prompt for the category. It does
 * not add facts that are not in the story.
 */
import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { z } from "zod";
import { isHeavyNews, type NewsBreakStory } from "./news-break";
import { isUnsuitableText } from "./morning-announcements";
import { absoluteUrl, pageAlternates, publishedIso, xHandle } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { getTag } from "./tags";
import { addDays, formatLongDate, mountainDay, parseIsoDate, SITE_LAUNCH } from "./weeks";
import { BEDTIME_PATH } from "./bedtime-path";
import { siteConfig } from "@/site.config";

export { BEDTIME_PATH };
export const BEDTIME_GAP_DAYS = 60;
/** Tonight and the previous 29 nights stay in the sitemap. Older nights are noindex. */
export const BEDTIME_INDEX_DAYS = 30;
/** Nights computed past today so an editor can check the upcoming rotation. */
export const BEDTIME_LOOKAHEAD = 6;
/** The archive lists the indexable window: tonight and the previous 29 nights. */
export const BEDTIME_ARCHIVE_LIMIT = BEDTIME_INDEX_DAYS;

export const BEDTIME_DESCRIPTION =
  "One gentle good-news story for bedtime. A short read-aloud, a pillow question, and a slower listen button, for a grown-up to read with a young child.";

export const BEDTIME_GOODNIGHT = "Goodnight. The story can rest until morning.";

const PINS_FILE = path.join(process.cwd(), "data/bedtime-pins.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const editorSchema = z
  .object({
    pins: z.record(isoDate, slugSchema),
    exclude: z.array(slugSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    for (const slug of data.exclude) {
      if (seen.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate slug ${slug}` });
      }
      seen.add(slug);
    }
  });

export type BedtimeEditor = z.infer<typeof editorSchema>;

export type BedtimeCandidate = NewsBreakStory & {
  slug: string;
  title: string;
  dek: string;
  date: string;
  category: string;
  kidFriendly?: boolean;
  draft?: boolean;
  image?: string;
  sourceUrl?: string;
  state?: string;
  country?: string;
};

export type BedtimeNight<T extends BedtimeCandidate = BedtimeCandidate> = {
  date: string;
  path: string;
  pinned: boolean;
  readAloud: string;
  question: string;
  story: T;
};

export type BedtimeSchedule<T extends BedtimeCandidate = BedtimeCandidate> = {
  nights: BedtimeNight<T>[];
  errors: string[];
};

const BLOCKED_TAGS = new Set([
  "animal-rescue",
  "search-and-rescue",
  "cancer-support",
  "ems",
  "firefighters",
  "first-responders",
  "dispatch",
]);

const CATEGORY_SCORE: Record<string, number> = {
  animals: 40,
  community: 32,
  heroes: 26,
  science: 18,
  "health-tech": 8,
};

/** Tags that lean toward animals, kindness, nature, helpers, or a cozy community moment. */
const COZY_TAGS = new Set([
  "kindness",
  "parks",
  "trees",
  "rivers",
  "community-garden",
  "wildlife-conservation",
  "birds",
  "cats",
  "dogs",
  "horses",
  "libraries",
  "little-free-libraries",
  "playgrounds",
  "community-meals",
  "volunteers",
  "kids",
  "teachers",
  "students",
  "pet-adoption",
  "sea-turtles",
  "therapy-animals",
  "pollinators",
  "trails",
  "neighbors",
  "zoos",
  "farming",
  "toys",
  "music",
  "art",
  "festivals",
  "literacy",
  "schools",
  "inclusion",
  "seniors",
  "service-dogs",
  "scholarships",
]);

const GENTLE_BLOCKS: { reason: string; pattern: RegExp }[] = [
  {
    reason: "rescue from danger",
    pattern:
      /\b(?:rescued from|rescue from|pulled from|pulled out of|trapped|stranded|drown(?:ed|ing)|down a well|into a well|from a well|fell (?:into|in|off|from)|cliff|sinkhole|avalanche|rubble)\b/i,
  },
  {
    reason: "illness",
    pattern:
      /\b(?:hospitals?|surger(?:y|ies)|diseases?|illness(?:es)?|diagnos(?:ed|is)|a patient\b|patients\b|ambulances?|paramedics?|intensive care|emergency rooms?|medical emergenc(?:y|ies)|nicu|\bicu\b|seizures?|strokes?|transplants?|chemo(?:therapy)?|tumou?rs?|cancers?|overdoses?|dialysis)\b/i,
  },
  {
    reason: "accident",
    pattern: /\b(?:accidents?|crash(?:ed|es)?|collisions?|wrecks?)\b/i,
  },
  {
    reason: "disaster",
    pattern:
      /\b(?:disasters?|floodwaters?|flooding|flooded|flash floods?|hurricanes?|tornado(?:es)?|earthquakes?|tsunamis?|landslides?|wildfires?|evacuat(?:ed|ion|ing))\b/i,
  },
  {
    reason: "loss",
    pattern: /\b(?:passed away|funerals?|grief|grieving|mourning|died|dying|death|deaths|dead|orphaned|killed|killing)\b/i,
  },
  {
    reason: "fire",
    pattern: /\b(?:fires?|blaze|flames|burned|burning|wildfires?|smoke|arson)\b/i,
  },
  {
    reason: "medical emergency",
    pattern: /\b(?:cpr|revived|unconscious|life-saving|lifesaving|emergency call|911)\b/i,
  },
  {
    reason: "scary",
    pattern:
      /\b(?:haunted|nightmares?|horror|terrifying|frightening|scary|spooky|ghosts?|monsters?|halloween|attack(?:ed|s)?|bitten|bites?|blood(?:y)?|violence|violent|weapons?|guns?|shootings?)\b/i,
  },
];

const PILLOW_QUESTIONS: Record<string, readonly string[]> = {
  animals: [
    "What animal would you like to dream about tonight?",
    "If you could say goodnight to an animal, which one would you choose?",
    "What gentle animal sound do you like to hear?",
  ],
  community: [
    "Who makes your home feel cozy at the end of the day?",
    "What is a kind thing people can do for their neighbors?",
    "What small kindness could you offer tomorrow?",
  ],
  heroes: [
    "Who is a helper you are glad to know?",
    "What does a helper do that you are glad about?",
    "If you could help for one quiet hour, what would you do?",
  ],
  science: [
    "What is something in nature you like to notice?",
    "What quiet wonder would you like to look at tomorrow?",
    "What is a small thing outside that makes you curious?",
  ],
  "health-tech": [
    "What is something that helps people feel looked after?",
    "What tool makes a day a little easier?",
    "Who helps take care of people where you live?",
  ],
};

export function bedtimePath(date: string): string {
  return `${BEDTIME_PATH}/${date}`;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

export function bedtimePageTitle(date: string, landing = false): string {
  if (landing) return "Tonight's Good News";
  return `Tonight's Good News for ${formatLongDate(date)}`;
}

export function bedtimeDateLabel(iso: string): string {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  const weekday = WEEKDAYS[new Date(Date.UTC(parts.y, parts.m - 1, parts.d)).getUTCDay()];
  return `${weekday}, ${formatLongDate(iso)}`;
}

export function bedtimeMetadata(path: string, title: string, description: string, index: boolean): Metadata {
  const image = {
    url: `${path}/opengraph-image`,
    alt: title,
    width: 1200,
    height: 630,
    type: "image/png" as const,
  };
  return {
    title,
    description,
    alternates: pageAlternates(path),
    ...(index ? {} : { robots: { index: false as const, follow: true as const } }),
    openGraph: {
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      site: xHandle(),
      title,
      description,
      images: [image.url],
    },
  };
}

/** The kid read-aloud. The dek is the summary when a classroom summary is missing. */
export function bedtimeReadAloud(story: Pick<BedtimeCandidate, "kidSummary" | "dek">): string {
  const summary = story.kidSummary?.replace(/\s+/g, " ").trim();
  if (summary) return summary;
  return story.dek.replace(/\s+/g, " ").trim();
}

export function clipBedtimeText(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const space = slice.lastIndexOf(" ");
  return (space > 80 ? slice.slice(0, space) : slice).replace(/[,:;.\s]+$/, "");
}

function dayNumber(day: string): number {
  const parts = parseIsoDate(day);
  if (!parts) return 0;
  return Math.floor(Date.UTC(parts.y, parts.m - 1, parts.d) / 86_400_000);
}

/** A stable mix of the night and the slug, so tied scores rotate instead of sticking to one file. */
function mix(date: string, slug: string): number {
  let hash = 2166136261;
  const key = `${date}\0${slug}`;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function visibleText(story: BedtimeCandidate): string {
  const tags = story.tags ?? [];
  const tagText = tags.flatMap((tag) => [tag.replaceAll("-", " "), getTag(tag)?.label ?? ""]);
  return [story.title, story.shortTitle, story.dek, story.kidSummary, story.imageAlt, ...tagText]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("\n");
}

function fullText(story: BedtimeCandidate): string {
  return [visibleText(story), story.body, ...(story.kidQuestions ?? [])].filter(Boolean).join("\n");
}

/** Why a story cannot be read at bedtime. Undefined means it can. */
export function bedtimeBlockReason(story: BedtimeCandidate): string | undefined {
  if (story.draft) return "draft";
  if (!story.kidFriendly) return "not kid-friendly";
  if (!bedtimeReadAloud(story)) return "no read-aloud";
  for (const tag of story.tags ?? []) {
    if (BLOCKED_TAGS.has(tag)) return `tag ${tag}`;
  }
  const text = fullText(story);
  if (isUnsuitableText(text)) return "classroom safety filter";
  if (isHeavyNews(story)) return "heavy news";
  for (const rule of GENTLE_BLOCKS) {
    if (rule.pattern.test(text)) return rule.reason;
  }
  return undefined;
}

/** Higher scores are animals, kindness, nature, helpers, and cozy community moments. */
export function bedtimeFavorScore(story: Pick<BedtimeCandidate, "category" | "tags">): number {
  let score = CATEGORY_SCORE[story.category] ?? 0;
  let tagBonus = 0;
  for (const tag of story.tags ?? []) {
    if (COZY_TAGS.has(tag)) tagBonus += 6;
  }
  score += Math.min(tagBonus, 12);
  return score;
}

export function pillowQuestion(category: string, date: string): string {
  const list = PILLOW_QUESTIONS[category] ?? PILLOW_QUESTIONS.community;
  const index = Math.abs(dayNumber(date)) % list.length;
  return list[index] ?? list[0];
}

export function isBedtimeIndexable(date: string, today: string): boolean {
  if (!parseIsoDate(date) || !parseIsoDate(today) || date > today) return false;
  return date >= addDays(today, 1 - BEDTIME_INDEX_DAYS);
}

export function loadBedtimeEditor(): BedtimeEditor {
  const raw = fs.readFileSync(PINS_FILE, "utf8");
  return parseBedtimeEditor(JSON.parse(raw));
}

export function parseBedtimeEditor(value: unknown): BedtimeEditor {
  const parsed = editorSchema.safeParse(value);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join(".") || "file"}: ${issue.message}`).join("; ");
    throw new Error(`data/bedtime-pins.json: ${details}`);
  }
  return parsed.data;
}

function laterDate(a: string, b: string): string {
  return a > b ? a : b;
}

/**
 * Animals, community, and helpers take more nights than other categories.
 * Science stands in for nature. The list is the bias, not a promise that every
 * night is one of these. A night with no story left in the preferred category
 * uses the rest of the gentle pool.
 */
const FAVORED_ROTATION = [
  "animals",
  "community",
  "heroes",
  "animals",
  "community",
  "science",
  "animals",
  "heroes",
  "community",
  "animals",
] as const;

function preferredCategory(date: string): (typeof FAVORED_ROTATION)[number] {
  return FAVORED_ROTATION[Math.abs(dayNumber(date)) % FAVORED_ROTATION.length];
}

function pickFromPool<T extends BedtimeCandidate>(date: string, available: T[]): T | undefined {
  if (!available.length) return undefined;
  const preferred = preferredCategory(date);
  const inCategory = available.filter((story) => story.category === preferred);
  const pool = inCategory.length ? inCategory : available;
  let best = 0;
  for (const story of pool) best = Math.max(best, bedtimeFavorScore(story));
  const band = pool.filter((story) => bedtimeFavorScore(story) >= best - 6);
  band.sort((a, b) => {
    const mixed = mix(date, b.slug) - mix(date, a.slug);
    if (mixed !== 0) return mixed;
    return a.slug.localeCompare(b.slug);
  });
  return band[0];
}

export function buildBedtimeSchedule<T extends BedtimeCandidate>(
  stories: T[],
  editor: BedtimeEditor,
  today: string,
  start = SITE_LAUNCH,
): BedtimeSchedule<T> {
  const errors: string[] = [];
  if (!parseIsoDate(today) || !parseIsoDate(start)) {
    return { nights: [], errors: ["Bedtime dates must be YYYY-MM-DD."] };
  }

  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const exclude = new Set(editor.exclude);
  for (const slug of editor.exclude) {
    if (!bySlug.has(slug)) errors.push(`exclude: ${slug} is not a published story.`);
  }

  let through = addDays(today, BEDTIME_LOOKAHEAD);
  for (const date of Object.keys(editor.pins)) {
    if (!parseIsoDate(date)) {
      errors.push(`pins: ${date} is not a calendar date.`);
      continue;
    }
    if (date > through) through = date;
  }

  const blocked = new Map<string, string>();
  const gentle: T[] = [];
  for (const story of stories) {
    const reason = bedtimeBlockReason(story);
    if (reason) blocked.set(story.slug, reason);
    else gentle.push(story);
  }

  for (const [date, slug] of Object.entries(editor.pins)) {
    if (!parseIsoDate(date)) continue;
    const story = bySlug.get(slug);
    if (!story) {
      errors.push(`${date}: pinned slug ${slug} is not a published story.`);
      continue;
    }
    if (exclude.has(slug)) errors.push(`${date}: pinned slug ${slug} is on the exclude list.`);
    const reason = blocked.get(slug);
    if (reason) errors.push(`${date}: pinned slug ${slug} is excluded by the bedtime filter (${reason}).`);
    if (story.date > date) errors.push(`${date}: pinned slug ${slug} is dated ${story.date}, after that night.`);
  }

  const lastUsed = new Map<string, number>();
  const nights: BedtimeNight<T>[] = [];
  if (through < start) return { nights, errors };

  for (let date = start; date <= through; date = addDays(date, 1)) {
    const nightNumber = dayNumber(date);
    const banned = (slug: string) => {
      const last = lastUsed.get(slug);
      return last !== undefined && nightNumber - last > 0 && nightNumber - last < BEDTIME_GAP_DAYS;
    };

    const pin = editor.pins[date];
    let picked: T | undefined;
    let pinned = false;
    if (pin) {
      const story = bySlug.get(pin);
      const reason = story ? blocked.get(pin) : "missing";
      const tooSoon = story ? banned(pin) : false;
      if (story && !reason && !exclude.has(pin) && !tooSoon && story.date <= date) {
        picked = story;
        pinned = true;
      } else if (story && tooSoon) {
        errors.push(`${date}: pinned slug ${pin} repeats a story from the last ${BEDTIME_GAP_DAYS} nights.`);
      }
    }

    if (!picked) {
      const available = gentle.filter((story) => !exclude.has(story.slug) && story.date <= date && !banned(story.slug));
      picked = pickFromPool(date, available);
    }

    if (!picked) {
      errors.push(`${date}: no gentle story is available.`);
      continue;
    }

    lastUsed.set(picked.slug, nightNumber);
    nights.push({
      date,
      path: bedtimePath(date),
      pinned,
      readAloud: bedtimeReadAloud(picked),
      question: pillowQuestion(picked.category, date),
      story: picked,
    });
  }

  return { nights, errors };
}

type Memo = { today: string; editorJson: string; stories: readonly BedtimeCandidate[]; schedule: BedtimeSchedule };

let memo: Memo | null = null;

export function getBedtimeSchedule(stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeSchedule<Story> {
  const editor = loadBedtimeEditor();
  const editorJson = JSON.stringify(editor);
  if (memo && memo.today === today && memo.editorJson === editorJson && memo.stories === stories) {
    return memo.schedule as BedtimeSchedule<Story>;
  }
  const schedule = buildBedtimeSchedule(stories, editor, today);
  memo = { today, editorJson, stories, schedule };
  return schedule;
}

export function bedtimeNights(stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story>[] {
  return getBedtimeSchedule(stories, today).nights;
}

export function bedtimeNight(date: string, stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story> | undefined {
  if (!parseIsoDate(date)) return undefined;
  return bedtimeNights(stories, today).find((night) => night.date === date);
}

export function tonightBedtime(stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story> | undefined {
  return bedtimeNight(today, stories, today);
}

/** Tonight plus the next nights, for an editor checking the rotation. */
export function upcomingBedtime(count = BEDTIME_LOOKAHEAD + 1, stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story>[] {
  const end = addDays(today, count - 1);
  return bedtimeNights(stories, today).filter((night) => night.date >= today && night.date <= end);
}

export function indexableBedtimeNights(stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story>[] {
  return bedtimeNights(stories, today).filter((night) => isBedtimeIndexable(night.date, today));
}

export function recentBedtimeNights(nights: BedtimeNight[], today: string, limit = BEDTIME_ARCHIVE_LIMIT): BedtimeNight[] {
  return nights.filter((night) => night.date <= today).slice(-limit).reverse();
}

export function bedtimeJsonLd(night: BedtimeNight, path: string) {
  const url = absoluteUrl(path);
  const image = night.story.image ? absoluteUrl(night.story.image) : absoluteUrl("/opengraph-image");
  const landing = path === BEDTIME_PATH;
  const crumbs = [
    { name: "Today", path: "/" },
    { name: "Tonight's Good News", path: BEDTIME_PATH },
  ];
  if (!landing) crumbs.push({ name: formatLongDate(night.date), path });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Article", "CreativeWork"],
        "@id": `${url}#bedtime`,
        headline: bedtimePageTitle(night.date, landing),
        name: night.story.title,
        description: clipBedtimeText(night.readAloud),
        url,
        image,
        datePublished: publishedIso(night.date),
        inLanguage: "en-US",
        isAccessibleForFree: true,
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isBasedOn: absoluteUrl(`/story/${night.story.slug}`),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(crumb.path),
        })),
      },
    ],
  };
}

export function bedtimeOgLines(night: BedtimeNight | undefined, landing = false): { kicker: string; title: string; footer: string } {
  if (!night) {
    return { kicker: "Tonight's Good News", title: "A gentle story for bedtime", footer: "For a grown-up to read aloud" };
  }
  return {
    kicker: landing ? "Tonight's Good News" : formatLongDate(night.date),
    title: night.story.title,
    footer: "A gentle story for bedtime",
  };
}

/** Nights that have a page. Future nights stay in the schedule and off the site until that date. */
export function bedtimePages(stories: Story[] = getPublishedStories(), today = mountainDay()): BedtimeNight<Story>[] {
  return bedtimeNights(stories, today).filter((night) => night.date <= today);
}
