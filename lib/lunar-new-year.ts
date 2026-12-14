/**
 * Lunar New Year 2027 roundup at /lunar-new-year/2027.
 *
 * /lunar-new-year redirects to this edition. Stories are chosen from the
 * archive. Nothing on the page is invented. Editor pins and an exclude list
 * live in data/lunar-new-year-2027.json.
 *
 * A story stays off when it is a draft or when it matches the news-break
 * heavy-news filter (violence, use of force, politics) or a tragedy-centered
 * headline. A pin cannot put a blocked story back.
 *
 * The Hong Kong Observatory's 2027 calendar names the year Ding-wei, the year
 * of the Goat, and lists Saturday, February 6 as the first day of the first
 * lunar month. English calendars also call that year the Fire Goat. The page
 * does not assign fortunes or personalities to the year.
 *
 * The homepage and /world callout are eligible January 30 through February 8,
 * 2027, America/Denver. See ADDING_STORIES.md.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCountry } from "./countries";
import { heavyNewsReason } from "./news-break";
import { listingJsonLd } from "./seo";
import { getPublishedStories, type Story } from "./stories";

export const LUNAR_NEW_YEAR_YEAR = 2027;

export const LUNAR_NEW_YEAR_INDEX_PATH = "/lunar-new-year";

export const LUNAR_NEW_YEAR_PATH = `/lunar-new-year/${LUNAR_NEW_YEAR_YEAR}`;

export const LUNAR_NEW_YEAR_TITLE = "Year of the Goat: Good News from Across Asia and Beyond";

export const LUNAR_NEW_YEAR_DESCRIPTION =
  "Verified stories for Lunar New Year 2027, the Year of the Goat, from places that mark the holiday and from diaspora communities when the archive has them. Each report was already checked and is linked to its source.";

export const LUNAR_NEW_YEAR_SHARE =
  "Lunar New Year 2027 is Saturday, February 6, the Year of the Goat. Verified stories from across Asia and diaspora communities.";

/** January 30 through February 8, 2027, America/Denver. One edition, not every year. */
export const LUNAR_NEW_YEAR_BANNER_WINDOW = {
  start: "2027-01-30",
  end: "2027-02-08",
  timeZone: "America/Denver",
} as const;

export const LUNAR_NEW_YEAR_DATE = "2027-02-06";

/** How many Celebrating Here pins an editor can set. Auto-picks stay at one per country. */
export const CELEBRATING_HERE_MAX = 8;

export const KIDS_PIN_MAX = 12;

/**
 * Places named for this edition, in the order they are shown.
 * Names for the country link come from the country list. `localName` is the
 * name used for the holiday in that place, not a claim that everyone there
 * celebrates the same way.
 */
export const LUNAR_PLACES = [
  { code: "CN", localName: "Spring Festival" },
  { code: "TW", localName: "Spring Festival" },
  { code: "HK", localName: "Lunar New Year" },
  { code: "MO", localName: "Lunar New Year" },
  { code: "VN", localName: "Tết" },
  { code: "KR", localName: "Seollal" },
  { code: "SG", localName: "Lunar New Year" },
  { code: "MY", localName: "Lunar New Year" },
  { code: "ID", localName: "Lunar New Year" },
  { code: "PH", localName: "Lunar New Year" },
  { code: "TH", localName: "Lunar New Year" },
  { code: "MN", localName: "Tsagaan Sar" },
] as const;

export const DIASPORA_PLACES = [
  { code: "US" },
  { code: "CA" },
  { code: "GB" },
  { code: "AU" },
] as const;

const PLACE_CODES = LUNAR_PLACES.map((place) => place.code) as [
  (typeof LUNAR_PLACES)[number]["code"],
  ...(typeof LUNAR_PLACES)[number]["code"][],
];

const DIASPORA_CODES = new Set<string>(DIASPORA_PLACES.map((place) => place.code));

const LOCAL_NAME = new Map<string, string>(LUNAR_PLACES.map((place) => [place.code, place.localName]));

const CONFIG_PATH = path.join(process.cwd(), "data", "lunar-new-year-2027.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

/**
 * Force and violence the heavy-news list does not already name.
 * "bomb" is omitted so a seed bomb stays. "shot" alone is omitted so a photo credit can stay.
 */
const EXTRA_HARM =
  /\b(?:tasers?|tasered|pepper[- ]spray|stab(?:bed|bing)|assault(?:ed|s)?|murdered|homicide|airstrikes?|massacres?)\b/i;

/** Tragedy at the center of the headline. A phone that "died" in the deck is not this phrase. */
const TITLE_TRAGEDY =
  /\b(?:killed|murdered|homicide|funeral|obituary|died|dies|death|deaths|dead|fatal|fatality|suicide|overdose|mourning|tragic|tragedy)\b/i;

/**
 * Strong phrases for the Celebrating Here section.
 * Title, deck, city, place, tags, and body are checked. Photo credits are not.
 * A generic festival, or the word "Chinese" by itself, does not qualify.
 */
const DIASPORA_TEXT =
  /\b(?:chinatowns?|koreatowns?|japantowns?|little saigon|asian[-\s]americans?|lunar new years?|chinese new years?|seollal|tsagaan sar|tết(?:\s+nguyên\s+đán)?|tet nguyen dan|lion dances?|dragon dances?|hong bao|ang pao|lai see|spring festivals?)\b|\b(?:chinese|korean|vietnamese|filipino|taiwanese|cantonese|hmong|hong kong)\s+communit(?:y|ies)\b/i;

const DIASPORA_TAGS = new Set([
  "lunar-new-year",
  "chinese-new-year",
  "chinatown",
  "seollal",
  "tet",
  "tsagaan-sar",
  "diaspora",
  "asian-american",
]);

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    places: z.record(z.enum(PLACE_CODES), slugSchema),
    celebratingHere: z.array(slugSchema),
    kids: z.array(slugSchema),
  })
  .strict()
  .superRefine((config, ctx) => {
    const excluded = new Set<string>();
    for (const slug of config.exclude) {
      if (excluded.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate slug ${slug}` });
      }
      excluded.add(slug);
    }
    const placeSlugs = new Map<string, string>();
    for (const [code, slug] of Object.entries(config.places)) {
      const previous = placeSlugs.get(slug);
      if (previous) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["places", code],
          message: `${slug} is already pinned for ${previous}`,
        });
      }
      placeSlugs.set(slug, code);
      if (excluded.has(slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["places", code],
          message: `${slug} is pinned and excluded`,
        });
      }
    }
    const celebrating = new Set<string>();
    for (const slug of config.celebratingHere) {
      if (celebrating.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["celebratingHere"], message: `Duplicate slug ${slug}` });
      }
      celebrating.add(slug);
      if (excluded.has(slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["celebratingHere"],
          message: `${slug} is pinned and excluded`,
        });
      }
      const place = placeSlugs.get(slug);
      if (place) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["celebratingHere"],
          message: `${slug} is already pinned for ${place}`,
        });
      }
    }
    const kidSlugs = new Set<string>();
    for (const slug of config.kids) {
      if (kidSlugs.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["kids"], message: `Duplicate slug ${slug}` });
      }
      kidSlugs.add(slug);
      if (excluded.has(slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["kids"],
          message: `${slug} is pinned and excluded`,
        });
      }
    }
    if (config.celebratingHere.length > CELEBRATING_HERE_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["celebratingHere"],
        message: `Pin at most ${CELEBRATING_HERE_MAX} stories`,
      });
    }
    if (config.kids.length > KIDS_PIN_MAX) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kids"],
        message: `Pin at most ${KIDS_PIN_MAX} stories`,
      });
    }
  });

export type LunarEditorConfig = z.infer<typeof editorSchema>;

export type LunarSource = {
  slug: string;
  title: string;
  dek: string;
  body?: string;
  date: string;
  country: string;
  state?: string;
  city?: string;
  place?: string;
  tags?: string[];
  draft?: boolean;
  kidFriendly?: boolean;
  kidSummary?: string;
  kidQuestions?: string[];
  featured?: boolean;
  top5?: number;
  worldPick?: boolean;
  image?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageReuseReason?: string;
  sourceName?: string;
  shortTitle?: string;
  emphasis?: string;
  correction?: string;
};

export type LunarPlace = {
  code: string;
  name: string;
  slug: string;
  localName: string;
};

export type LunarPlacePick<T> = LunarPlace & {
  story: T;
  pinned: boolean;
};

export type LunarStoryPick<T> = {
  story: T;
  pinned: boolean;
  question?: string;
};

export type LunarCountry = { code: string; name: string; slug: string };

export type LunarPage<T> = {
  year: number;
  places: LunarPlacePick<T>[];
  missing: LunarPlace[];
  celebratingHere: LunarStoryPick<T>[];
  kids: LunarStoryPick<T>[];
  countries: LunarCountry[];
  stories: T[];
  pinErrors: string[];
  latest?: string;
};

export function parseLunarEditorConfig(value: unknown): LunarEditorConfig {
  return editorSchema.parse(value);
}

export function loadLunarEditorConfig(): LunarEditorConfig {
  return parseLunarEditorConfig(JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")));
}

export function flagEmoji(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65));
}

export function lunarPlace(code: string): LunarPlace {
  const info = getCountry(code);
  return {
    code,
    name: info?.name ?? code,
    slug: info?.slug ?? code.toLowerCase(),
    localName: LOCAL_NAME.get(code) ?? "Lunar New Year",
  };
}

export function lunarBlockReason(story: LunarSource): string | undefined {
  if (story.draft) return "draft";
  const heavy = heavyNewsReason(story);
  if (heavy) return heavy;
  const text = [story.title, story.dek, story.body, story.kidSummary, ...(story.kidQuestions ?? [])].filter(Boolean).join("\n");
  const harm = text.match(EXTRA_HARM);
  if (harm?.[0]) return harm[0];
  if (TITLE_TRAGEDY.test(story.title)) return story.title.match(TITLE_TRAGEDY)?.[0];
  return undefined;
}

function diasporaHaystack(story: LunarSource): string {
  const tags = (story.tags ?? []).map((tag) => tag.replaceAll("-", " "));
  return [story.title, story.shortTitle, story.dek, story.city, story.place, story.body, ...tags].filter(Boolean).join("\n");
}

/** True when a US, Canada, UK, or Australia story is about a diaspora community or the holiday. */
export function isDiasporaStory(story: LunarSource): boolean {
  if (!DIASPORA_CODES.has(story.country)) return false;
  if ((story.tags ?? []).some((tag) => DIASPORA_TAGS.has(tag))) return true;
  return DIASPORA_TEXT.test(diasporaHaystack(story));
}

export function qualifiesForPlace(story: LunarSource, code: string): boolean {
  if (lunarBlockReason(story)) return false;
  return story.country === code;
}

export function qualifiesForCelebratingHere(story: LunarSource): boolean {
  if (lunarBlockReason(story)) return false;
  return isDiasporaStory(story);
}

export function kidQuestion(story: LunarSource): string | undefined {
  const question = story.kidQuestions?.find((item) => item.trim());
  return question?.trim();
}

export function qualifiesForKids(story: LunarSource): boolean {
  if (lunarBlockReason(story)) return false;
  if (!story.kidFriendly || !kidQuestion(story)) return false;
  if (LUNAR_PLACES.some((place) => story.country === place.code)) return true;
  return isDiasporaStory(story);
}

function storyScore(story: LunarSource): number {
  let score = 0;
  if (story.kidFriendly && kidQuestion(story)) score += 80;
  if (story.featured) score += 16;
  if (story.worldPick) score += 10;
  if (story.top5) score += 14 - story.top5;
  if ((story.imageAlt ?? "").trim().length >= 40) score += 4;
  if (story.image && !story.imageReuseReason) score += 4;
  if (story.date >= "2026-01-01") score += 8;
  return score;
}

function compareStories(a: LunarSource, b: LunarSource): number {
  const score = storyScore(b) - storyScore(a);
  if (score) return score;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function bestOf<T extends LunarSource>(stories: readonly T[]): T | undefined {
  if (!stories.length) return undefined;
  return [...stories].sort(compareStories)[0];
}

export function lunarCountries(stories: readonly { country: string }[]): LunarCountry[] {
  const order = [...LUNAR_PLACES.map((place) => place.code), ...DIASPORA_PLACES.map((place) => place.code)];
  const present = new Set(stories.map((story) => story.country));
  const codes: string[] = order.filter((code) => present.has(code));
  for (const code of present) {
    if (!codes.includes(code)) codes.push(code);
  }
  return codes.map((code) => {
    const info = getCountry(code);
    return { code, name: info?.name ?? code, slug: info?.slug ?? code.toLowerCase() };
  });
}

export function lunarIntro(): string[] {
  return [
    "Saturday, February 6, 2027 is the first day of the lunar year. The Hong Kong Observatory's 2027 calendar calls the year Ding-wei, the year of the Goat, and lists that Saturday as the first day of the first lunar month. English-language calendars also call Ding-wei the Fire Goat. Goat, sheep, and ram are names for the same year. This page does not say what the year will bring for any person.",
    "The day has different names. In China, Taiwan, Hong Kong, and Macao it is the Spring Festival, or Lunar New Year. In Vietnam it is Tết. In South Korea it is Seollal. In Mongolia it is Tsagaan Sar, and that date can fall on a different day. Communities in Singapore, Malaysia, Indonesia, the Philippines, and Thailand mark the holiday as well, as do families in the United States, Canada, the United Kingdom, and Australia. A public holiday, a family meal, and a visit home are not the same in every place. timeanddate lists Tết on Friday, February 5, 2027 and Seollal on Sunday, February 7, 2027.",
    "The stories below were already in the archive. Each one is checked and linked to the original report.",
  ];
}

export function buildLunarNewYear<T extends LunarSource>(stories: readonly T[], config: LunarEditorConfig): LunarPage<T> {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }
  const excluded = new Set(config.exclude);
  const used = new Set<string>();

  function reject(
    label: string,
    slug: string,
    story: T | undefined,
    qualify: (item: T) => boolean,
    allowSelected = false,
  ): T | undefined {
    if (excluded.has(slug)) {
      pinErrors.push(`${label}: pinned slug ${slug} is on the exclude list.`);
      return undefined;
    }
    if (!story) {
      pinErrors.push(`${label}: pinned slug ${slug} is not a published story.`);
      return undefined;
    }
    const blocked = lunarBlockReason(story);
    if (blocked) {
      pinErrors.push(`${label}: pinned slug ${slug} is excluded by the content filter (${blocked}).`);
      return undefined;
    }
    if (!qualify(story)) {
      pinErrors.push(`${label}: pinned slug ${slug} does not qualify for this section.`);
      return undefined;
    }
    if (!allowSelected && used.has(slug)) {
      pinErrors.push(`${label}: pinned slug ${slug} is already used in another section.`);
      return undefined;
    }
    return story;
  }

  const places: LunarPlacePick<T>[] = [];
  for (const place of LUNAR_PLACES) {
    const info = lunarPlace(place.code);
    const pinnedSlug = config.places[place.code];
    if (pinnedSlug) {
      const story = reject(place.code, pinnedSlug, bySlug.get(pinnedSlug), (item) => qualifiesForPlace(item, place.code));
      if (story) {
        places.push({ ...info, story, pinned: true });
        used.add(story.slug);
        continue;
      }
    }
    const auto = bestOf(
      published.filter((story) => !used.has(story.slug) && !excluded.has(story.slug) && qualifiesForPlace(story, place.code)),
    );
    if (!auto) continue;
    places.push({ ...info, story: auto, pinned: false });
    used.add(auto.slug);
  }

  const celebratingHere: LunarStoryPick<T>[] = [];
  for (const slug of config.celebratingHere) {
    const story = reject("celebratingHere", slug, bySlug.get(slug), qualifiesForCelebratingHere);
    if (!story) continue;
    celebratingHere.push({ story, pinned: true });
    used.add(story.slug);
  }
  const celebratingCountries = new Set(celebratingHere.map((pick) => pick.story.country));
  for (const place of DIASPORA_PLACES) {
    if (celebratingHere.length >= CELEBRATING_HERE_MAX) break;
    if (celebratingCountries.has(place.code)) continue;
    const auto = bestOf(
      published.filter(
        (story) =>
          !used.has(story.slug) &&
          !excluded.has(story.slug) &&
          story.country === place.code &&
          qualifiesForCelebratingHere(story),
      ),
    );
    if (!auto) continue;
    celebratingHere.push({ story: auto, pinned: false });
    used.add(auto.slug);
    celebratingCountries.add(place.code);
  }

  const selected = [...places.map((place) => place.story), ...celebratingHere.map((pick) => pick.story)];
  const kids: LunarStoryPick<T>[] = [];
  const kidSlugs = new Set<string>();
  function addKid(story: T, pinned: boolean) {
    if (kidSlugs.has(story.slug)) return;
    const question = kidQuestion(story);
    if (!question) return;
    kids.push({ story, pinned, question });
    kidSlugs.add(story.slug);
  }
  for (const slug of config.kids) {
    const story = reject("kids", slug, bySlug.get(slug), qualifiesForKids, true);
    if (!story) continue;
    addKid(story, true);
  }
  for (const story of selected) {
    if (!qualifiesForKids(story) || excluded.has(story.slug)) continue;
    addKid(story, false);
  }

  const missing = LUNAR_PLACES.filter((place) => !places.some((pick) => pick.code === place.code)).map((place) =>
    lunarPlace(place.code),
  );
  const listed = [...selected, ...kids.map((pick) => pick.story).filter((story) => !selected.includes(story))];
  const latest = listed.map((story) => story.date).sort().at(-1);
  return {
    year: LUNAR_NEW_YEAR_YEAR,
    places,
    missing,
    celebratingHere,
    kids,
    countries: lunarCountries(listed),
    stories: listed,
    pinErrors,
    latest,
  };
}

let cache: LunarPage<Story> | null = null;

export function getLunarNewYear(): LunarPage<Story> {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const page = buildLunarNewYear(getPublishedStories(), loadLunarEditorConfig());
  if (page.pinErrors.length) {
    throw new Error(`Lunar New Year ${LUNAR_NEW_YEAR_YEAR} config:\n- ${page.pinErrors.join("\n- ")}`);
  }
  cache = page;
  return page;
}

export function celebratingHereGaps(page: Pick<LunarPage<LunarSource>, "celebratingHere">): LunarPlace[] {
  const covered = new Set(page.celebratingHere.map((pick) => pick.story.country));
  return DIASPORA_PLACES.filter((place) => !covered.has(place.code)).map((place) => lunarPlace(place.code));
}

export function formatLunarNewYearGapReport(page: LunarPage<LunarSource>): string {
  const here = celebratingHereGaps(page);
  const lines = [
    `Lunar New Year ${page.year}: ${LUNAR_NEW_YEAR_TITLE}`,
    `Places with a story: ${page.places.length} of ${LUNAR_PLACES.length}`,
    page.missing.length
      ? `No matching story:\n${page.missing.map((place) => `${place.code} ${place.name} (${place.localName})`).join("\n")}`
      : "No matching story: none. Every listed place has a story.",
    here.length
      ? `Celebrating Here has no matching story:\n${here.map((place) => `${place.code} ${place.name}`).join("\n")}`
      : "Celebrating Here: every listed country has a story.",
    `Kids: ${page.kids.length}`,
  ];
  if (page.places.length) {
    lines.push(
      `Covered:\n${page.places.map((place) => `${place.code} ${place.name} (${place.localName}) ${place.story.slug}`).join("\n")}`,
    );
  }
  return lines.join("\n");
}

export function lunarNewYearJsonLd(page: LunarPage<Pick<Story, "slug" | "title">>) {
  return listingJsonLd({
    name: LUNAR_NEW_YEAR_TITLE,
    description: LUNAR_NEW_YEAR_DESCRIPTION,
    path: LUNAR_NEW_YEAR_PATH,
    crumbs: [
      { name: "Today", path: "/" },
      { name: "World", path: "/world" },
      { name: LUNAR_NEW_YEAR_TITLE, path: LUNAR_NEW_YEAR_PATH },
    ],
    stories: page.stories,
  });
}
