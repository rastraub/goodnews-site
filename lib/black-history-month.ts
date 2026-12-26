/**
 * Black History Month 2027 hub at /black-history-month/2027.
 *
 * Stories come from the archive, dated 2026 or later. A story is included
 * only when its own text names a Black community, a Black-led group, or
 * Black history. A surname, a place called Black, or a color does not count.
 * When the text is not clear, the story stays off. Editor pins and excludes
 * live in data/black-history-month-2027-pins.json.
 *
 * The page can be read any day. The homepage callout is January 25 through
 * February 28, 2027, America/Denver. Before February 1, a thin state list
 * uses coming-February-1 copy.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getKidStories } from "./kids";
import { heavyNewsReason } from "./news-break";
import { compareStateStories } from "./state-story-hub";
import { getStateByCode, STATES, type StateInfo } from "./states";
import { getPublishedStories, type Story } from "./stories";
import { mountainDay } from "./weeks";

export const BLACK_HISTORY_MONTH_PATH = "/black-history-month/2027";

export const BLACK_HISTORY_MONTH_TITLE = "Building Up Communities: Good News for Black History Month 2027";

export const BLACK_HISTORY_MONTH_DESCRIPTION =
  "Archive stories for Black History Month, February 1 through February 28, 2027, about communities building together. A story is included only when the report itself names a Black community, a Black-led group, or Black history.";

export const BLACK_HISTORY_MONTH_TIME_ZONE = "America/Denver";

/** Stories dated before this stay off, even when the wording would qualify. */
export const BLACK_HISTORY_MONTH_ARCHIVE_FROM = "2026-01-01";

export const BLACK_HISTORY_MONTH_START = "2027-02-01";

export const BLACK_HISTORY_MONTH_END = "2027-02-28";

export const BLACK_HISTORY_MONTH_CALLOUT_START = "2027-01-25";

export const BLACK_HISTORY_MONTH_CALLOUT_END = "2027-02-28";

/** At most this many stories on one state. */
export const BLACK_HISTORY_MONTH_PER_STATE = 2;

/** Below this many covered places, pre-February copy says the fuller page is coming February 1. */
export const BLACK_HISTORY_MONTH_THIN_STATES = 8;

/** History Made Here stays a short list. */
export const BLACK_HISTORY_MONTH_HISTORY_LIMIT = 6;

/** The printable sheet holds this many classroom stories. */
export const BLACK_HISTORY_MONTH_CLASSROOM_COUNT = 4;

const PINS_PATH = path.join(process.cwd(), "data", "black-history-month-2027-pins.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const stateCodeSchema = z.string().regex(/^[A-Z]{2}$/, "Use a two-letter USPS code");

const pinListSchema = z.union([slugSchema, z.array(slugSchema).min(1).max(BLACK_HISTORY_MONTH_PER_STATE)]);

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    pins: z.record(stateCodeSchema, pinListSchema),
    history: z.array(slugSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenExclude = new Set<string>();
    for (const slug of data.exclude) {
      if (seenExclude.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate exclude slug ${slug}` });
      }
      seenExclude.add(slug);
    }
    const seenHistory = new Set<string>();
    for (const slug of data.history) {
      if (seenHistory.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["history"], message: `Duplicate history slug ${slug}` });
      }
      seenHistory.add(slug);
    }
    for (const [code, value] of Object.entries(data.pins)) {
      const slugs = pinSlugs(value);
      if (new Set(slugs).size !== slugs.length) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pins", code], message: "Duplicate pin slug" });
      }
    }
  });

export type BlackHistoryEditorConfig = {
  exclude: string[];
  pins: Record<string, string | string[]>;
  history: string[];
};

/**
 * Fields that are the story's own words. Photo alt text, credits, and source
 * URLs stay out, so a color in a caption or a name in a link cannot qualify a story.
 */
export type BlackHistorySource = {
  slug: string;
  title: string;
  shortTitle?: string;
  dek: string;
  body?: string;
  date: string;
  country: string;
  state?: string;
  alsoStates: string[];
  tags: string[];
  city?: string;
  place?: string;
  category?: string;
  sourceName?: string;
  sourceUrl?: string;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  kidSummary?: string;
  kidQuestions?: string[];
  kidFriendly?: boolean;
  featured?: boolean;
  top5?: number;
  draft?: boolean;
};

/** Phrases that state the Black-community angle. A bare "Black" does not match. */
const IDENTITY_PATTERNS: RegExp[] = [
  /\bAfrican[-\s]Americans?\b/i,
  /\bBlack[-\s]owned\b/,
  /\bBlack[-\s]led\b/,
  /\bBlack communit(?:y|ies)\b/,
  /\bBlack history\b/,
  /\bhistorically Black\b/i,
  /\bHBCUs?\b/,
  /\bJuneteenth\b/i,
  /\bfirst Black\b/,
  /\bBlack Men\b/,
  /\bBlack Women\b/,
  /\bBlack,\s+(?:Indigenous|Creole|Native)\b/,
  /\bBlack (?:educators?|teachers?|doctors?|nurses?|students?|alumni|alumnae?|alumnus|church(?:es)?|business(?:es)?|entrepreneurs?|mentors?|cemeter(?:y|ies)|neighborhoods?|residents?|famil(?:y|ies)|youth|children|Americans?|people|colleges?|universit(?:y|ies)|graduates?)\b/i,
  /\benslaved African[-\s]Americans?\b/i,
  /\bBlack burial grounds?\b/,
];

/** Tags that name a community-building theme once the identity line is already clear. */
const COMMUNITY_TAGS = ["teachers", "scholarships", "public-health", "community-meals", "food-banks"] as const;

const HISTORY_TEXT =
  /\b(?:museums?|landmarks?|historic sites?|national historic|cemeter(?:y|ies)|burial grounds?|heritage|inscribed|inscription|anniversar(?:y|ies)|reopened|full restoration|preservation)\b/i;

export type BlackHistoryPick = {
  story: Story;
  pinned: boolean;
};

export type BlackHistoryStateGroup = {
  state: StateInfo;
  stories: BlackHistoryPick[];
};

export type BlackHistoryClassroomStory = {
  story: Story;
  question: string;
};

export type BlackHistoryMonthHub = {
  stateGroups: BlackHistoryStateGroup[];
  coveredCount: number;
  gaps: StateInfo[];
  history: BlackHistoryPick[];
  kids: Story[];
  classroom: BlackHistoryClassroomStory[];
  pinErrors: string[];
  latest?: string;
  imageStory?: Story;
};

export function isIsoDay(day: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(day);
}

/** January 25 through February 28, 2027, America/Denver. */
export function blackHistoryMonthCalloutOn(day: string): boolean {
  return isIsoDay(day) && day >= BLACK_HISTORY_MONTH_CALLOUT_START && day <= BLACK_HISTORY_MONTH_CALLOUT_END;
}

export function blackHistoryMonthCalloutVisible(now = new Date()): boolean {
  return blackHistoryMonthCalloutOn(mountainDay(now));
}

/** February 1, 2027, America/Denver, and after. */
export function blackHistoryMonthStarted(day: string): boolean {
  return isIsoDay(day) && day >= BLACK_HISTORY_MONTH_START;
}

export function blackHistoryMonthComingSoon(day: string, covered: number): boolean {
  return isIsoDay(day) && day < BLACK_HISTORY_MONTH_START && covered < BLACK_HISTORY_MONTH_THIN_STATES;
}

export function blackHistoryMonthLede(day: string, covered: number): string {
  if (blackHistoryMonthComingSoon(day, covered)) {
    return "Black History Month runs February 1 through February 28, 2027. This page is live now, and a fuller set of states is coming February 1. The stories below are already in the archive. Each one stays only when the report itself names a Black community, a Black-led group, or Black history.";
  }
  if (!blackHistoryMonthStarted(day)) {
    return "Black History Month runs February 1 through February 28, 2027. These archive stories are ready to read. Each one stays on the page only when the report itself names a Black community, a Black-led group, or Black history.";
  }
  return "February 1 through February 28, 2027. These are archive stories about communities building something together. A story is here only when the report itself names a Black community, a Black-led group, or Black history. Nothing on this page guesses a person's race.";
}

export function storyPlainText(story: Pick<BlackHistorySource, "title" | "shortTitle" | "dek" | "body" | "kidSummary" | "kidQuestions">): string {
  return [story.title, story.shortTitle, story.dek, story.body, story.kidSummary, ...(story.kidQuestions ?? [])]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("\n");
}

/** The phrase that made the angle clear, or undefined when the text does not say it. */
export function blackHistoryIdentity(story: Pick<BlackHistorySource, "title" | "shortTitle" | "dek" | "body" | "kidSummary" | "kidQuestions">): string | undefined {
  const text = storyPlainText(story);
  for (const pattern of IDENTITY_PATTERNS) {
    const match = text.match(pattern);
    if (match?.[0]) return match[0];
  }
  return undefined;
}

function eligibleBase(story: BlackHistorySource): boolean {
  if (story.draft) return false;
  if (!isIsoDay(story.date) || story.date < BLACK_HISTORY_MONTH_ARCHIVE_FROM) return false;
  if (heavyNewsReason(story)) return false;
  return Boolean(blackHistoryIdentity(story));
}

function communitySignal(story: BlackHistorySource): boolean {
  if (COMMUNITY_TAGS.some((tag) => story.tags.includes(tag))) return true;
  const text = storyPlainText(story);
  if (/\b(?:church(?:es)?|congregations?|pastors?|AME)\b/i.test(text)) return true;
  if (/\b(?:teachers?|educators?)\b/i.test(text)) return true;
  if (/\b(?:doctors?|nurses?|physicians?|clinics?)\b/i.test(text)) return true;
  if (/\bHBCUs?\b/.test(text) || /\bhistorically Black\b/i.test(text)) return true;
  if (/\bmentors?\b/i.test(text) || /\bmentoring\b/i.test(text)) return true;
  if (/\bscholarships?\b/i.test(text)) return true;
  if (/\b(?:giveaways?|donat\w*|food pantr(?:y|ies))\b/i.test(text)) return true;
  if (/\bBlack[-\s]owned\b/.test(text)) return true;
  if (/\bfirst Black\b/.test(text)) return true;
  if (/\b(?:volunteer\w*|cleared|reclaimed)\b/i.test(text) && /\b(?:cemeter(?:y|ies)|burial grounds?|historic)\b/i.test(text)) {
    return true;
  }
  return false;
}

export function isCommunityStory(story: BlackHistorySource): boolean {
  return eligibleBase(story) && communitySignal(story);
}

export function isHistoryStory(story: BlackHistorySource): boolean {
  return eligibleBase(story) && HISTORY_TEXT.test(storyPlainText(story));
}

/** Community-building or a historic place. The calendar uses this same cut. */
export function isOnBlackHistoryMonthHub(story: BlackHistorySource): boolean {
  return isCommunityStory(story) || isHistoryStory(story);
}

function pinSlugs(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value];
}

function covers(story: Pick<BlackHistorySource, "state" | "alsoStates">, code: string): boolean {
  return story.state === code || story.alsoStates.includes(code);
}

function byDateDesc(a: BlackHistorySource, b: BlackHistorySource): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

/** Tie-break after date, featured, and Top 5. Specific community work ranks above a passing line. */
export function blackHistoryQuality(story: BlackHistorySource): number {
  const text = storyPlainText(story);
  let score = 0;
  if (/\bHBCUs?\b|\bhistorically Black\b/i.test(text)) score += 4;
  if (/\bscholarships?\b/i.test(text)) score += 3;
  if (/\b(?:teachers?|educators?|doctors?|nurses?)\b/i.test(text)) score += 3;
  if (/\b(?:church(?:es)?|congregations?|mentors?)\b/i.test(text)) score += 2;
  if (/\b(?:cemeter(?:y|ies)|museums?|heritage)\b/i.test(text)) score += 2;
  return score;
}

export function parseBlackHistoryMonthPins(value: unknown): BlackHistoryEditorConfig {
  const result = editorSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Black History Month pins: ${details}`);
  }
  return result.data;
}

export function loadBlackHistoryMonthPins(): BlackHistoryEditorConfig {
  const raw = fs.readFileSync(PINS_PATH, "utf8");
  return parseBlackHistoryMonthPins(JSON.parse(raw));
}

export function buildBlackHistoryMonthHub(stories: Story[], config: BlackHistoryEditorConfig): BlackHistoryMonthHub {
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const exclude = new Set(config.exclude);
  const pinErrors: string[] = [];

  for (const slug of config.exclude) {
    const story = bySlug.get(slug);
    if (!story || story.draft) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }

  for (const slug of config.history) {
    const story = bySlug.get(slug);
    if (!story || story.draft) {
      pinErrors.push(`history: ${slug} is not a published story.`);
      continue;
    }
    if (exclude.has(slug)) {
      pinErrors.push(`history: ${slug} is excluded.`);
      continue;
    }
    if (!isHistoryStory(story)) pinErrors.push(`history: ${slug} is not a history story on this hub.`);
  }

  for (const [code, value] of Object.entries(config.pins)) {
    if (!getStateByCode(code)) {
      pinErrors.push(`${code}: unknown state code.`);
      continue;
    }
    for (const slug of pinSlugs(value)) {
      const story = bySlug.get(slug);
      if (!story || story.draft) {
        pinErrors.push(`${code}: pinned slug ${slug} is not a published story.`);
        continue;
      }
      if (exclude.has(slug)) {
        pinErrors.push(`${code}: pinned slug ${slug} is excluded.`);
        continue;
      }
      if (!isCommunityStory(story)) {
        pinErrors.push(`${code}: pinned slug ${slug} does not qualify for this hub.`);
        continue;
      }
      if (!covers(story, code)) pinErrors.push(`${code}: pinned slug ${slug} is not filed in that state.`);
    }
  }

  const community = stories.filter((story) => isCommunityStory(story) && story.country === "US" && Boolean(getStateByCode(story.state)));
  const chosen = new Map<string, BlackHistoryPick[]>();
  const used = new Set<string>();
  const overridden = new Set<string>();

  for (const state of STATES) {
    const list: BlackHistoryPick[] = [];
    const raw = config.pins[state.code];
    if (raw) {
      for (const slug of pinSlugs(raw)) {
        if (list.length >= BLACK_HISTORY_MONTH_PER_STATE) break;
        const story = bySlug.get(slug);
        if (!story || story.draft || exclude.has(slug) || !isCommunityStory(story) || !covers(story, state.code)) continue;
        list.push({ story, pinned: true });
        used.add(slug);
      }
      if (list.length) overridden.add(state.code);
    }
    chosen.set(state.code, list);
  }

  const homeRows = STATES.map((state) => ({
    state,
    candidates: community
      .filter((story) => story.state === state.code && !used.has(story.slug) && !exclude.has(story.slug))
      .sort((a, b) => compareStateStories(state.code, blackHistoryQuality, a, b)),
  }))
    .filter((row) => {
      const current = chosen.get(row.state.code) ?? [];
      return !overridden.has(row.state.code) && current.length < BLACK_HISTORY_MONTH_PER_STATE && row.candidates.length > 0;
    })
    .sort((a, b) => a.candidates.length - b.candidates.length || a.state.name.localeCompare(b.state.name));

  for (const row of homeRows) {
    const list = chosen.get(row.state.code) ?? [];
    for (const candidate of row.candidates) {
      if (list.length >= BLACK_HISTORY_MONTH_PER_STATE) break;
      if (used.has(candidate.slug)) continue;
      list.push({ story: candidate, pinned: false });
      used.add(candidate.slug);
    }
    chosen.set(row.state.code, list);
  }

  for (const state of STATES) {
    const list = chosen.get(state.code) ?? [];
    if (list.length > 0 || overridden.has(state.code)) continue;
    const candidates = community
      .filter((story) => covers(story, state.code) && !exclude.has(story.slug))
      .sort((a, b) => compareStateStories(state.code, blackHistoryQuality, a, b));
    const next = candidates.find((candidate) => !used.has(candidate.slug));
    if (!next) continue;
    list.push({ story: next, pinned: false });
    used.add(next.slug);
    chosen.set(state.code, list);
  }

  const stateGroups = STATES.flatMap((state) => {
    const storiesForState = chosen.get(state.code) ?? [];
    if (!storiesForState.length) return [];
    return [{ state, stories: storiesForState }];
  });

  const historyPool = stories.filter((story) => isHistoryStory(story) && !exclude.has(story.slug));
  const history: BlackHistoryPick[] = [];
  const historySeen = new Set<string>();
  for (const slug of config.history) {
    if (history.length >= BLACK_HISTORY_MONTH_HISTORY_LIMIT) break;
    const story = bySlug.get(slug);
    if (!story || story.draft || exclude.has(slug) || !isHistoryStory(story) || historySeen.has(slug)) continue;
    history.push({ story, pinned: true });
    historySeen.add(slug);
  }
  for (const story of historyPool.slice().sort(byDateDesc)) {
    if (history.length >= BLACK_HISTORY_MONTH_HISTORY_LIMIT) break;
    if (historySeen.has(story.slug)) continue;
    history.push({ story, pinned: false });
    historySeen.add(story.slug);
  }

  const ordered: Story[] = [];
  const seen = new Set<string>();
  function addStory(story: Story) {
    if (seen.has(story.slug)) return;
    seen.add(story.slug);
    ordered.push(story);
  }
  for (const group of stateGroups) {
    for (const pick of group.stories) addStory(pick.story);
  }
  for (const pick of history) addStory(pick.story);

  const kids = getKidStories(ordered).slice().sort(byDateDesc);
  const classroom = kids.slice(0, BLACK_HISTORY_MONTH_CLASSROOM_COUNT).flatMap((story) => {
    const question = story.kidQuestions?.[0]?.trim();
    if (!question) return [];
    return [{ story, question }];
  });

  const dated = ordered.slice().sort(byDateDesc);
  const imageStory = dated[0];

  return {
    stateGroups,
    coveredCount: stateGroups.length,
    gaps: STATES.filter((state) => !(chosen.get(state.code) ?? []).length),
    history,
    kids,
    classroom,
    pinErrors,
    latest: imageStory?.date,
    imageStory,
  };
}

let cache: BlackHistoryMonthHub | null = null;

export function getBlackHistoryMonthHub(): BlackHistoryMonthHub {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const hub = buildBlackHistoryMonthHub(getPublishedStories(), loadBlackHistoryMonthPins());
  if (hub.pinErrors.length) {
    throw new Error(`Black History Month pins:\n- ${hub.pinErrors.join("\n- ")}`);
  }
  cache = hub;
  return hub;
}
