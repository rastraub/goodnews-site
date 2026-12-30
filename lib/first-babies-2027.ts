/**
 * First Babies of 2027 hub at /first-babies-2027.
 *
 * A story qualifies when it has the tag first-baby-2027, a date from
 * 2027-01-01 through 2027-01-10, is not a draft, and is editorApproved.
 * US stories fill the state grid through the shared one-story picker.
 * Stories outside the United States fill Around the world.
 * Editor pins and an exclude list live in data/first-babies-2027.json.
 *
 * The page stays noindex, and out of the sitemap, until five qualifying
 * stories exist. See ADDING_STORIES.md for the child-privacy rules.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { pickStateStories, type StateHubSlot } from "./state-story-hub";
import { getPublishedStories, type Story } from "./stories";

export const FIRST_BABIES_2027_PATH = "/first-babies-2027";

export const FIRST_BABIES_2027_TAG = "first-baby-2027";

export const FIRST_BABIES_2027_START = "2027-01-01";

export const FIRST_BABIES_2027_END = "2027-01-10";

export const FIRST_BABIES_2027_INDEX_MINIMUM = 5;

export const FIRST_BABIES_2027_TITLE = "First baby of 2027, state by state";

export const FIRST_BABIES_2027_HEADING = "Welcome to the World: First Babies of 2027";

export const FIRST_BABIES_2027_DESCRIPTION =
  "The first baby of 2027 and the first baby born in 2027, gathered from hospital and local news reports. One card for each US state, plus first babies around the world. Each story credits the hospital and the local outlet.";

export const US_STATE_COUNT = 50;

const CONFIG_PATH = path.join(process.cwd(), "data", "first-babies-2027.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    states: z.record(z.string().regex(/^[A-Z]{2}$/, "Use a two-letter USPS code"), slugSchema),
    world: z.array(slugSchema),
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
    const seenWorld = new Set<string>();
    for (const slug of data.world) {
      if (seenWorld.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["world"], message: `Duplicate world pin ${slug}` });
      }
      seenWorld.add(slug);
    }
  });

export type FirstBabiesEditorConfig = z.infer<typeof editorSchema>;

export type FirstBabiesStory = Pick<
  Story,
  | "slug"
  | "date"
  | "title"
  | "dek"
  | "country"
  | "state"
  | "alsoStates"
  | "tags"
  | "featured"
  | "top5"
  | "draft"
  | "editorApproved"
  | "body"
>;

export type WorldBabyStory<T> = { story: T; pinned: boolean };

export type FirstBabies2027Hub<T extends FirstBabiesStory = Story> = {
  slots: StateHubSlot<T>[];
  covered: StateHubSlot<T>[];
  gaps: StateHubSlot<T>[];
  statesCovered: number;
  world: WorldBabyStory<T>[];
  pinErrors: string[];
  stories: T[];
  imageStory?: T;
  latest?: string;
  empty: boolean;
  indexable: boolean;
};

/**
 * Street-number plus a street type. City names and hospital names do not match.
 * Used by validate-stories for first-baby-2027 stories.
 */
export const FIRST_BABY_STREET_ADDRESS =
  /\b\d{1,6}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,4}\s+(?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Court|Ct\.?|Way|Place|Pl\.?|Terrace|Ter\.?|Circle|Cir\.?|Highway|Hwy\.?|Parkway|Pkwy\.?)\b/i;

export function firstBabyStreetAddress(story: { title: string; dek: string; body?: string; place?: string }): string | undefined {
  const text = `${story.title}\n${story.dek}\n${story.place ?? ""}\n${story.body ?? ""}`;
  const match = FIRST_BABY_STREET_ADDRESS.exec(text);
  return match?.[0];
}

export function emptyFirstBabiesEditorConfig(): FirstBabiesEditorConfig {
  return { exclude: [], states: {}, world: [] };
}

export function parseFirstBabiesEditorConfig(value: unknown): FirstBabiesEditorConfig {
  const result = editorSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`First Babies of 2027 config: ${details}`);
  }
  return result.data;
}

export function loadFirstBabiesEditorConfig(): FirstBabiesEditorConfig {
  const raw = fs.readFileSync(CONFIG_PATH, "utf8");
  return parseFirstBabiesEditorConfig(JSON.parse(raw));
}

export function firstBabiesDateInWindow(date: string): boolean {
  return date >= FIRST_BABIES_2027_START && date <= FIRST_BABIES_2027_END;
}

export function isFirstBaby2027Story(story: {
  tags: readonly string[];
  date: string;
  draft?: boolean;
  editorApproved?: boolean;
}): boolean {
  if (story.draft) return false;
  if (story.editorApproved === false) return false;
  if (!story.tags.includes(FIRST_BABIES_2027_TAG)) return false;
  return firstBabiesDateInWindow(story.date);
}

export function isUsFirstBabyStory(story: { country: string; state?: string }): boolean {
  return story.country === "US" || Boolean(story.state);
}

export function firstBabiesIndexable(storyCount: number): boolean {
  return storyCount >= FIRST_BABIES_2027_INDEX_MINIMUM;
}

export function firstBabiesRobots(indexable: boolean) {
  if (indexable) {
    return {
      index: true as const,
      follow: true as const,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
      "max-video-preview": -1,
    };
  }
  return { index: false as const, follow: true as const };
}

export function statesCoveredLabel(statesCovered: number): string {
  return `${statesCovered} of ${US_STATE_COUNT} states`;
}

function compareWorld(a: FirstBabiesStory, b: FirstBabiesStory): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
  if (featured) return featured;
  return a.slug.localeCompare(b.slug);
}

export function buildFirstBabies2027Hub<T extends FirstBabiesStory>(
  stories: T[],
  config: FirstBabiesEditorConfig,
): FirstBabies2027Hub<T> {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft && story.editorApproved !== false);
  const bySlug = new Map(published.map((story) => [story.slug, story]));

  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }

  const qualifies = (story: T) => isFirstBaby2027Story(story) && !config.exclude.includes(story.slug);

  for (const slug of config.world) {
    const story = bySlug.get(slug);
    if (!story) {
      pinErrors.push(`world: pinned slug ${slug} is not a published story.`);
      continue;
    }
    if (config.exclude.includes(slug)) {
      pinErrors.push(`world: pinned slug ${slug} is on the exclude list.`);
      continue;
    }
    if (!qualifies(story)) {
      pinErrors.push(`world: pinned slug ${slug} does not qualify for this hub.`);
      continue;
    }
    if (isUsFirstBabyStory(story)) {
      pinErrors.push(`world: pinned slug ${slug} is a US story. Pin it under states.`);
    }
  }

  const usStories = published.filter((story) => isUsFirstBabyStory(story));
  const statePick = pickStateStories({
    stories: usStories,
    pins: config.states,
    qualifies: (story) => qualifies(story) && isUsFirstBabyStory(story),
  });
  pinErrors.push(...statePick.pinErrors);

  const covered = statePick.slots.filter((slot) => slot.story);
  const gaps = statePick.slots.filter((slot) => !slot.story);
  const statesCovered = covered.filter((slot) => slot.state.code !== "DC").length;

  const pinnedWorld = config.world.flatMap((slug) => {
    const story = bySlug.get(slug);
    if (!story || !qualifies(story) || isUsFirstBabyStory(story)) return [];
    return [{ story, pinned: true }];
  });
  const pinnedWorldSlugs = new Set(pinnedWorld.map((item) => item.story.slug));
  const autoWorld = published
    .filter((story) => qualifies(story) && !isUsFirstBabyStory(story) && !pinnedWorldSlugs.has(story.slug))
    .sort(compareWorld)
    .map((story) => ({ story, pinned: false }));
  const world = [...pinnedWorld, ...autoWorld];

  const seen = new Set<string>();
  const listed: T[] = [];
  for (const slot of covered) {
    if (!slot.story || seen.has(slot.story.slug)) continue;
    seen.add(slot.story.slug);
    listed.push(slot.story);
  }
  for (const item of world) {
    if (seen.has(item.story.slug)) continue;
    seen.add(item.story.slug);
    listed.push(item.story);
  }
  const latest = listed.map((story) => story.date).sort().at(-1);
  const imageStory = listed[0];

  return {
    slots: statePick.slots,
    covered,
    gaps,
    statesCovered,
    world,
    pinErrors,
    stories: listed,
    imageStory,
    latest,
    empty: listed.length === 0,
    indexable: firstBabiesIndexable(listed.length),
  };
}

let cache: FirstBabies2027Hub | null = null;

export function getFirstBabies2027Hub(): FirstBabies2027Hub {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const hub = buildFirstBabies2027Hub(getPublishedStories(), loadFirstBabiesEditorConfig());
  if (hub.pinErrors.length) {
    throw new Error(`First Babies of 2027 config:\n- ${hub.pinErrors.join("\n- ")}`);
  }
  cache = hub;
  return hub;
}
