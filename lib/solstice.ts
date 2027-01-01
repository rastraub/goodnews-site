/**
 * Winter solstice roundup at /solstice/2026.
 *
 * /solstice redirects to the current edition. Stories are chosen from the
 * archive. Nothing on the page is invented. Editor pins and an exclude list
 * live in data/solstice-2026.json.
 *
 * A story stays off when it is a draft or when it matches the news-break
 * heavy-news filter (violence, use of force, politics) or a tragedy-centered
 * headline. A pin cannot put a blocked story back. Russia is not a
 * longest-night country. Indonesia is not a summer country.
 *
 * The homepage banner is eligible December 18 through December 23, 2026,
 * America/Denver. See ADDING_STORIES.md.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCountry } from "./countries";
import { heavyNewsReason } from "./news-break";
import { listingJsonLd } from "./seo";
import { getPublishedStories, type Story } from "./stories";

export const SOLSTICE_YEAR = 2026;

export const SOLSTICE_INDEX_PATH = "/solstice";

export const SOLSTICE_PATH = `/solstice/${SOLSTICE_YEAR}`;

export const SOLSTICE_TITLE = "Longest Night, Brightest Stories";

export const SOLSTICE_DESCRIPTION =
  "The December 21, 2026 solstice was the longest night in the north and the longest day in the south. Verified stories from the archive.";

export const SOLSTICE_SHARE =
  "December 21, 2026 was the solstice. Verified stories from long nights, southern summer, and winter light.";

/** How many stories a section should hold. The gap report flags anything under the minimum. */
export const SOLSTICE_SECTION_MIN = 6;

export const SOLSTICE_SECTION_MAX = 12;

/**
 * High-latitude northern countries. Russia is omitted on purpose.
 * Alaska is added from US state data, not from this set.
 */
export const LONGEST_NIGHT_COUNTRIES = ["NO", "SE", "FI", "IS", "DK", "GL", "FO", "EE", "LV", "LT", "CA", "GB", "IE"] as const;

/**
 * Southern Hemisphere countries named for this edition.
 * Indonesia is omitted so a story that is only partly southern does not slip in.
 */
export const SUMMER_NAMED_COUNTRIES = ["AU", "NZ", "ZA", "AR", "CL", "BR", "UY", "PE", "BO", "PY", "MZ", "NA", "BW", "MG", "FJ"] as const;

/**
 * Other Pacific islands that are south of the equator, or in the South Pacific.
 * Northern islands (Guam, the Marianas, Palau, the Marshalls, Micronesia) stay off.
 */
export const SOUTH_PACIFIC_COUNTRIES = ["AS", "CK", "PF", "KI", "NR", "NC", "NU", "NF", "PG", "PN", "WS", "SB", "TK", "TO", "TV", "VU", "WF"] as const;

/** Kept on the page before thinner named countries when the section is over the cap. */
const SUMMER_ANCHORS = new Set<string>(["AU", "NZ", "ZA", "AR", "CL", "BR", "PE", "FJ"]);

const NORTH_ORDER = ["NO", "SE", "FI", "IS", "DK", "GL", "FO", "EE", "LV", "LT", "CA", "GB", "IE", "AK"];

const SUMMER_ORDER = [...SUMMER_NAMED_COUNTRIES, ...SOUTH_PACIFIC_COUNTRIES];

const LONGEST_NIGHT = new Set<string>(LONGEST_NIGHT_COUNTRIES);

const SUMMER_NAMED = new Set<string>(SUMMER_NAMED_COUNTRIES);

const SOUTH_PACIFIC = new Set<string>(SOUTH_PACIFIC_COUNTRIES);

const CONFIG_PATH = path.join(process.cwd(), "data", "solstice-2026.json");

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
 * Scotland, when the story is filed in the United Kingdom.
 * City, place, title, and deck are checked. The body is checked only for the words Scotland and Scottish,
 * so a passing mention of a Scottish city in an English story does not take the slot.
 */
const SCOTLAND_LEAD =
  /\b(?:scotland|scottish|edinburgh|glasgow|aberdeen|aberdeenshire|dundee|inverness|stirling|paisley|kirkwall|lerwick|stornoway|oban|fort william|dumfries|falkirk|dunfermline|kirkcaldy|motherwell|greenock|kilmarnock|cumbernauld|east kilbride|glenrothes|dumbarton|helensburgh|prestwick|st\.?\s*andrews|saint andrews|elgin|pitlochry|aviemore|thurso|ullapool|mallaig|portree|tobermory|campbeltown|stranraer|galashiels|hawick|kelso|peebles|dornoch|canna|highlands|orkney|shetland|hebrides|isle of skye|skye|argyll|galloway|lothian|fife|moray|ayrshire|lanarkshire|renfrewshire|cairngorms|loch ness|loch lomond|glencoe|isle of mull|isle of lewis|isle of arran|isle of bute|isle of islay|firth of forth|firth of clyde|perth)\b/i;

const LIGHT_THEMES = ["illumination", "sky", "warmth"] as const;

export type SolsticeLightTheme = (typeof LIGHT_THEMES)[number];

/** Strong light phrases. These can match the body. Lanterns in an image credit do not. */
const ILLUMINATION_STRONG =
  /\b(?:diwali|hanukkah|chanukah|menorah|festival of lights?|light the night|christmas lights|holiday lights|community lights|string lights|canopy of (?:community )?lights|light display|light tradition|lights under)\b/i;

/**
 * A lantern in the headline or deck. Jack-o'-lanterns are Halloween pumpkins.
 * "Lantern House" is a shelter's name, not a lantern story.
 */
const LANTERN = /(?<![-'’])\blanterns?\b(?!\s+house)/i;

const SKY_STRONG = /\b(?:northern lights|aurora borealis|dark sky|stargaz\w*|milky way)\b/i;

const NIGHT_SKY = /\bnight sky\b/i;

const WARMTH_STRONG =
  /\b(?:heating and cooling|wheels for warmth|warming centers?|coat drives?|coats for kids|blankets for winter)\b/i;

/** A heat pump for a home, a rescue, or a heating bill. A pool heater is a different story. */
const HEAT_PUMP_HELP = /\bheat pumps?\b/i;
const POOL_HEAT = /\b(?:pool|aquatic|swimming)\b/i;

export const SOLSTICE_SECTIONS = [
  {
    id: "longestNight",
    anchor: "longest-night",
    title: "Where the night is longest",
    intro:
      "Stories from high latitudes, where December nights run long: the Nordics, Greenland, the Faroes, the Baltics, Canada, the United Kingdom, Ireland, and Alaska. A UK story from Scotland is preferred when the archive has one. Russia is left off.",
  },
  {
    id: "summer",
    anchor: "summer",
    title: "Where it's summer",
    intro:
      "Stories from south of the equator, where December 21 was the long day: southern Africa, South America, Australia, New Zealand, and Pacific islands. Indonesia is left off.",
  },
  {
    id: "lights",
    anchor: "lights",
    title: "Lights in the dark",
    intro:
      "Lanterns, night skies, festivals of light, heat for a cold house, winter coats, and other warmth. Any country can qualify. A story already used above is not repeated.",
  },
] as const;

export type SolsticeSectionId = (typeof SOLSTICE_SECTIONS)[number]["id"];

const editorSchema = z
  .object({
    exclude: z.array(slugSchema),
    longestNight: z.array(slugSchema),
    summer: z.array(slugSchema),
    lights: z.array(slugSchema),
  })
  .strict()
  .superRefine((config, ctx) => {
    const seen = new Map<string, string>();
    for (const field of ["exclude", "longestNight", "summer", "lights"] as const) {
      const local = new Set<string>();
      for (const slug of config[field]) {
        if (local.has(slug)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: `Duplicate slug ${slug}` });
        }
        local.add(slug);
        const previous = seen.get(slug);
        if (previous && field !== "exclude") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `${slug} is already listed under ${previous}`,
          });
        }
        if (field !== "exclude") seen.set(slug, field);
      }
    }
    for (const slug of config.exclude) {
      for (const field of ["longestNight", "summer", "lights"] as const) {
        if (config[field].includes(slug)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: `${slug} is pinned and excluded`,
          });
        }
      }
    }
  });

export type SolsticeEditorConfig = z.infer<typeof editorSchema>;

export type SolsticeSource = {
  slug: string;
  title: string;
  dek: string;
  body?: string;
  date: string;
  country: string;
  state?: string;
  alsoStates?: string[];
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
  correction?: string;
  shortTitle?: string;
  emphasis?: string;
};

export type SolsticePick<T> = {
  story: T;
  pinned: boolean;
  theme?: SolsticeLightTheme;
};

export type SolsticeSection<T> = {
  id: SolsticeSectionId;
  anchor: string;
  title: string;
  intro: string;
  picks: SolsticePick<T>[];
};

export type SolsticeCountry = { code: string; name: string; slug: string };

export type SolsticePage<T> = {
  year: number;
  sections: SolsticeSection<T>[];
  stories: T[];
  countries: SolsticeCountry[];
  pinErrors: string[];
  latest?: string;
};

export function parseSolsticeEditorConfig(value: unknown): SolsticeEditorConfig {
  return editorSchema.parse(value);
}

export function loadSolsticeEditorConfig(): SolsticeEditorConfig {
  return parseSolsticeEditorConfig(JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")));
}

export function flagEmoji(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code].map((char) => 0x1f1e6 + char.charCodeAt(0) - 65));
}

export function isAlaska(story: Pick<SolsticeSource, "country" | "state" | "alsoStates">): boolean {
  if (story.country !== "US") return false;
  if (story.state === "AK") return true;
  return (story.alsoStates ?? []).includes("AK");
}

export function isScotland(story: Pick<SolsticeSource, "country" | "city" | "place" | "title" | "dek" | "body">): boolean {
  if (story.country !== "GB") return false;
  const lead = [story.city, story.place, story.title, story.dek].filter(Boolean).join("\n");
  if (SCOTLAND_LEAD.test(lead)) return true;
  return /\b(?:scotland|scottish)\b/i.test(story.body ?? "");
}

export function isLongestNight(story: SolsticeSource): boolean {
  if (story.country === "RU") return false;
  if (isAlaska(story)) return true;
  return LONGEST_NIGHT.has(story.country);
}

export function isSummer(story: Pick<SolsticeSource, "country">): boolean {
  if (story.country === "ID") return false;
  return SUMMER_NAMED.has(story.country) || SOUTH_PACIFIC.has(story.country);
}

/**
 * Headline, deck, short title, and tags only.
 * A Diwali mention buried in the body, or a lantern in a photo credit, does not qualify.
 */
function lightText(story: SolsticeSource): string {
  return [story.title, story.shortTitle, story.dek, ...(story.tags ?? [])].filter(Boolean).join("\n");
}

function winterCoatGift(text: string): boolean {
  if (!/\bwinter coats?\b/i.test(text)) return false;
  if (/\b(?:bobcats?|fur|plumage)\b/i.test(text)) return false;
  return /\b(?:donat\w*|gave|given|giveaway|gives|giving|handed|hands out|hand out|collected|collecting|volunteers?|students|children|kids|families|households)\b/i.test(text);
}

/** Which light theme a story matches, if any. Image captions and the body are ignored. */
export function solsticeLightTheme(story: SolsticeSource): SolsticeLightTheme | undefined {
  const text = lightText(story);
  if (ILLUMINATION_STRONG.test(text) || LANTERN.test(text)) return "illumination";
  if (SKY_STRONG.test(text) || NIGHT_SKY.test(text)) return "sky";
  const heatPumpHelp = HEAT_PUMP_HELP.test(text) && !POOL_HEAT.test(text);
  if ((story.tags ?? []).includes("winter-clothes") || WARMTH_STRONG.test(text) || winterCoatGift(text) || heatPumpHelp) return "warmth";
  return undefined;
}

export function solsticeBlockReason(story: SolsticeSource): string | undefined {
  if (story.draft) return "draft";
  const heavy = heavyNewsReason(story);
  if (heavy) return heavy;
  const text = [story.title, story.dek, story.body, story.kidSummary, ...(story.kidQuestions ?? [])].filter(Boolean).join("\n");
  const harm = text.match(EXTRA_HARM);
  if (harm?.[0]) return harm[0];
  if (TITLE_TRAGEDY.test(story.title)) return story.title.match(TITLE_TRAGEDY)?.[0];
  return undefined;
}

export function qualifiesForSection(story: SolsticeSource, section: SolsticeSectionId): boolean {
  if (solsticeBlockReason(story)) return false;
  if (section === "longestNight") return isLongestNight(story);
  if (section === "summer") return isSummer(story);
  return solsticeLightTheme(story) !== undefined;
}

function storyScore(story: SolsticeSource, section: SolsticeSectionId): number {
  let score = 0;
  if (story.date.startsWith(String(SOLSTICE_YEAR))) score += 80;
  if (story.kidFriendly) score += 24;
  if (story.featured) score += 16;
  if (story.worldPick) score += 10;
  if (story.top5) score += 14 - story.top5;
  if ((story.imageAlt ?? "").trim().length >= 40) score += 4;
  if (story.image && !story.imageReuseReason) score += 4;
  if (section === "longestNight" && isScotland(story)) score += 64;
  if (solsticeLightTheme(story)) score += 8;
  const month = Number(story.date.slice(5, 7));
  const day = Number(story.date.slice(8, 10));
  if (month >= 1 && month <= 12 && day >= 1) score += Math.min(6, Math.floor(((month - 1) * 31 + day) / 62));
  return score;
}

function compareStories(section: SolsticeSectionId, a: SolsticeSource, b: SolsticeSource): number {
  const score = storyScore(b, section) - storyScore(a, section);
  if (score) return score;
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function bucketKey(story: SolsticeSource, section: SolsticeSectionId): string {
  if (section === "longestNight" && isAlaska(story)) return "AK";
  return story.country;
}

function chooseGeoBuckets(section: SolsticeSectionId, counts: Map<string, number>): string[] {
  const keys = [...counts.keys()];
  if (keys.length <= SOLSTICE_SECTION_MAX) return keys;
  if (section === "longestNight") {
    const ranked = [...keys].sort((a, b) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || a.localeCompare(b));
    return ranked.slice(0, SOLSTICE_SECTION_MAX);
  }
  const anchors = keys.filter((key) => SUMMER_ANCHORS.has(key));
  const named = keys.filter((key) => !SUMMER_ANCHORS.has(key) && SUMMER_NAMED.has(key));
  const rest = keys.filter((key) => !SUMMER_ANCHORS.has(key) && !SUMMER_NAMED.has(key));
  const byCount = (a: string, b: string) => (counts.get(a) ?? 0) - (counts.get(b) ?? 0) || a.localeCompare(b);
  named.sort(byCount);
  rest.sort(byCount);
  return [...anchors, ...named, ...rest].slice(0, SOLSTICE_SECTION_MAX);
}

function pickGeographic<T extends SolsticeSource>(
  section: SolsticeSectionId,
  pool: readonly T[],
  used: Set<string>,
  room: number,
): T[] {
  if (room <= 0) return [];
  const available = pool.filter((story) => !used.has(story.slug) && qualifiesForSection(story, section));
  const groups = new Map<string, T[]>();
  for (const story of available) {
    const key = bucketKey(story, section);
    const list = groups.get(key) ?? [];
    list.push(story);
    groups.set(key, list);
  }
  for (const list of groups.values()) list.sort((a, b) => compareStories(section, a, b));
  const counts = new Map([...groups.entries()].map(([key, list]) => [key, list.length]));
  const chosen = new Set(chooseGeoBuckets(section, counts));
  const order = section === "longestNight" ? NORTH_ORDER : SUMMER_ORDER;
  const picked: T[] = [];
  function take(story: T | undefined) {
    if (!story || picked.length >= room || used.has(story.slug)) return;
    picked.push(story);
  }
  for (const key of order) {
    if (!chosen.has(key)) continue;
    take(groups.get(key)?.[0]);
  }
  for (const [key, list] of groups) {
    if (!chosen.has(key) || order.includes(key)) continue;
    take(list[0]);
  }
  if (picked.length < SOLSTICE_SECTION_MIN) {
    const counts = new Map<string, number>();
    for (const story of picked) counts.set(bucketKey(story, section), 1);
    const rest = available.filter((story) => !picked.includes(story)).sort((a, b) => compareStories(section, a, b));
    for (const story of rest) {
      if (picked.length >= SOLSTICE_SECTION_MIN || picked.length >= room) break;
      const key = bucketKey(story, section);
      if ((counts.get(key) ?? 0) >= 2) continue;
      picked.push(story);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return picked;
}

function pickLights<T extends SolsticeSource>(pool: readonly T[], used: Set<string>, room: number): T[] {
  if (room <= 0) return [];
  const available = pool.filter((story) => !used.has(story.slug) && qualifiesForSection(story, "lights"));
  const byTheme: Record<SolsticeLightTheme, T[]> = { illumination: [], sky: [], warmth: [] };
  for (const story of available) {
    const theme = solsticeLightTheme(story);
    if (!theme) continue;
    byTheme[theme].push(story);
  }
  for (const theme of LIGHT_THEMES) byTheme[theme].sort((a, b) => compareStories("lights", a, b));
  const picked: T[] = [];
  const countryCount = new Map<string, number>();
  const seen = new Set<string>();
  let progressed = true;
  while (picked.length < room && progressed) {
    progressed = false;
    for (const theme of LIGHT_THEMES) {
      const story = byTheme[theme].find((item) => !seen.has(item.slug) && (countryCount.get(item.country) ?? 0) < SOLSTICE_SECTION_MAX);
      if (!story) continue;
      picked.push(story);
      seen.add(story.slug);
      countryCount.set(story.country, (countryCount.get(story.country) ?? 0) + 1);
      progressed = true;
      if (picked.length >= room) break;
    }
  }
  if (picked.length < SOLSTICE_SECTION_MIN) {
    const rest = available.filter((story) => !seen.has(story.slug)).sort((a, b) => compareStories("lights", a, b));
    for (const story of rest) {
      if (picked.length >= SOLSTICE_SECTION_MIN || picked.length >= room) break;
      picked.push(story);
      seen.add(story.slug);
    }
  }
  return picked;
}

function takePins<T extends SolsticeSource>(
  section: SolsticeSectionId,
  slugs: readonly string[],
  bySlug: Map<string, T>,
  exclude: readonly string[],
  used: Set<string>,
  errors: string[],
): SolsticePick<T>[] {
  const picks: SolsticePick<T>[] = [];
  if (slugs.length > SOLSTICE_SECTION_MAX) {
    errors.push(`${section}: pin at most ${SOLSTICE_SECTION_MAX} stories.`);
  }
  for (const slug of slugs) {
    if (exclude.includes(slug)) {
      errors.push(`${section}: pinned slug ${slug} is on the exclude list.`);
      continue;
    }
    if (used.has(slug)) {
      errors.push(`${section}: pinned slug ${slug} is already used in another section.`);
      continue;
    }
    const story = bySlug.get(slug);
    if (!story || story.draft) {
      errors.push(`${section}: pinned slug ${slug} is not a published story.`);
      continue;
    }
    const blocked = solsticeBlockReason(story);
    if (blocked) {
      errors.push(`${section}: pinned slug ${slug} is excluded by the content filter (${blocked}).`);
      continue;
    }
    if (!qualifiesForSection(story, section)) {
      errors.push(`${section}: pinned slug ${slug} does not qualify for this section.`);
      continue;
    }
    picks.push({ story, pinned: true, theme: solsticeLightTheme(story) });
    used.add(slug);
  }
  return picks;
}

export function solsticeCountries(stories: readonly { country: string }[]): SolsticeCountry[] {
  const codes = [...new Set(stories.map((story) => story.country))];
  codes.sort((a, b) => (getCountry(a)?.name ?? a).localeCompare(getCountry(b)?.name ?? b) || a.localeCompare(b));
  return codes.map((code) => {
    const info = getCountry(code);
    return { code, name: info?.name ?? code, slug: info?.slug ?? code.toLowerCase() };
  });
}

export function buildSolstice<T extends SolsticeSource>(stories: readonly T[], config: SolsticeEditorConfig): SolsticePage<T> {
  const pinErrors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) pinErrors.push(`exclude: ${slug} is not a published story.`);
  }
  const used = new Set<string>(config.exclude);
  const pinned = {
    longestNight: takePins("longestNight", config.longestNight, bySlug, config.exclude, used, pinErrors),
    summer: takePins("summer", config.summer, bySlug, config.exclude, used, pinErrors),
    lights: takePins("lights", config.lights, bySlug, config.exclude, used, pinErrors),
  };
  const sections: SolsticeSection<T>[] = SOLSTICE_SECTIONS.map((section) => {
    const pins = pinned[section.id];
    const room = Math.max(0, SOLSTICE_SECTION_MAX - pins.length);
    const auto =
      section.id === "lights" ? pickLights(published, used, room) : pickGeographic(section.id, published, used, room);
    for (const story of auto) used.add(story.slug);
    const picks = [
      ...pins,
      ...auto.map((story) => ({ story, pinned: false, theme: solsticeLightTheme(story) })),
    ];
    return { ...section, picks };
  });
  const listed = sections.flatMap((section) => section.picks.map((pick) => pick.story));
  const latest = listed.map((story) => story.date).sort().at(-1);
  return {
    year: SOLSTICE_YEAR,
    sections,
    stories: listed,
    countries: solsticeCountries(listed),
    pinErrors,
    latest,
  };
}

let cache: SolsticePage<Story> | null = null;

export function getSolstice(): SolsticePage<Story> {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const page = buildSolstice(getPublishedStories(), loadSolsticeEditorConfig());
  if (page.pinErrors.length) {
    throw new Error(`Solstice ${SOLSTICE_YEAR} config:\n- ${page.pinErrors.join("\n- ")}`);
  }
  cache = page;
  return page;
}

export function formatSolsticeGapReport(page: Pick<SolsticePage<SolsticeSource>, "year" | "sections" | "countries">): string {
  const lines = [
    `Winter solstice ${page.year}: ${SOLSTICE_TITLE}`,
    ...page.sections.map((section) => {
      const short = section.picks.length < SOLSTICE_SECTION_MIN ? ` — fewer than ${SOLSTICE_SECTION_MIN}` : "";
      return `${section.title}: ${section.picks.length}${short}`;
    }),
    `Countries on the page: ${page.countries.length} (${page.countries.map((country) => country.code).join(", ") || "none"})`,
  ];
  const thin = page.sections.filter((section) => section.picks.length < SOLSTICE_SECTION_MIN);
  lines.push(
    thin.length
      ? `Thin sections: ${thin.map((section) => `${section.title} (${section.picks.length})`).join("; ")}`
      : "Thin sections: none",
  );
  return lines.join("\n");
}

export function solsticeJsonLd(page: SolsticePage<Pick<Story, "slug" | "title">>) {
  return listingJsonLd({
    name: SOLSTICE_TITLE,
    description: SOLSTICE_DESCRIPTION,
    path: SOLSTICE_PATH,
    crumbs: [
      { name: "Today", path: "/" },
      { name: "World", path: "/world" },
      { name: SOLSTICE_TITLE, path: SOLSTICE_PATH },
    ],
    stories: page.stories,
  });
}

export function solsticeIntro(): string {
  return `December 21, ${SOLSTICE_YEAR} was the solstice. At 20:50 UTC (1:50 p.m. Mountain Time) the sun reached its southernmost point for the year. In the Northern Hemisphere that was the longest night. In the Southern Hemisphere it was the longest day. The stories below were already in the archive. Each one is checked and linked to the original report.`;
}
