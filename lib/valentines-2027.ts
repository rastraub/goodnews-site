/**
 * Valentine's week 2027 hub at /valentines/2027.
 *
 * Stories come only from the archive. A story qualifies when tags and the
 * public lead (title, short title, deck, kid summary) show neighbors helping
 * neighbors: a shoveled walk, a repaired porch, a meal, a rake or a mow, or
 * a street showing up for a family. Editor pins and excludes live in
 * data/valentines-2027.json. A pin cannot put a blocked story back.
 *
 * The printable kit is /valentines/2027/print. The homepage callout is
 * February 1–15, 2027, America/Denver. See ADDING_STORIES.md.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { countryName } from "./countries";
import { openGraphImage } from "./feed-image";
import { dateInRange, VALENTINES_BANNER_WINDOW } from "./homepage-banner";
import { calendarDay } from "./news-break-banner";
import { heavyNewsReason } from "./news-break";
import { absoluteUrl, publishedIso } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { getStateByCode, STATES, type StateInfo } from "./states";
import { siteConfig } from "@/site.config";

export const VALENTINES_PATH = "/valentines/2027";
export const VALENTINES_PRINT_PATH = "/valentines/2027/print";
export const VALENTINES_CALENDAR_PATH = "/calendar/valentines-day";

export const VALENTINES_TITLE = "Love Thy Neighbor: Good News from Next Door";

export const VALENTINES_DESCRIPTION =
  "Verified archive stories of neighbors helping neighbors for February 8–14, 2027, grouped by state, with a kid-safe set and a printable senior-center valentine kit.";

export const VALENTINES_SHARE =
  "Love Thy Neighbor, February 8–14, 2027: verified stories of neighbors helping the people next door.";

export const VALENTINES_PRINT_TITLE = "Valentines for a Senior Center";

export const VALENTINES_PRINT_DESCRIPTION =
  "Printable valentine cards for a senior center or care home. Each card has a fill-in prompt and a real kid-safe story. Call the facility first. Kids sign first names only.";

/** The week the hub is about. The homepage callout is the wider banner window. */
export const VALENTINES_WEEK = { start: "2027-02-08", end: "2027-02-14" } as const;

/** How many card templates the kit prints. */
export const VALENTINES_CARD_MIN = 4;
export const VALENTINES_CARD_MAX = 6;

const CONFIG_PATH = path.join(process.cwd(), "data", "valentines-2027.json");

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

/**
 * Fill-in lines for kids. These are prompts, not facts about any story.
 * The kit uses the first N, one per card, and N stays between 4 and 6.
 */
export const VALENTINES_CARD_PROMPTS = [
  "Something that made me smile this week...",
  "A good-news story I want to share with you...",
  "A neighbor I am glad to know...",
  "One kind thing I can do for someone nearby...",
  "A person who helped me, and how...",
  "A hello I want to send you...",
] as const;

const DUTY_TAGS = new Set(["first-responders", "firefighters", "police", "ems", "dispatch", "search-and-rescue"]);

const WILD_TAGS = new Set([
  "wildlife-conservation",
  "zoos",
  "sea-turtles",
  "whales",
  "birds",
  "marine-life",
]);

const TITLE_TRAGEDY =
  /\b(?:killed|murdered|homicide|funeral|obituary|died|dies|death|deaths|dead|fatal|fatality|suicide|overdose|mourning|tragic|tragedy)\b/i;

const DEK_TRAGEDY =
  /\b(?:murdered|homicide|funeral|obituary|suicide|overdose|mourning|tragic|tragedy|was killed|were killed|shot and killed|passed away)\b/i;

const EXTRA_HARM =
  /\b(?:tasers?|tasered|pepper[- ]spray|stab(?:bed|bing)|assault(?:ed|s)?|murdered|homicide|airstrikes?|massacres?)\b/i;

const NEIGHBOR_WORD = /\bneighbou?rs?\b/i;

const YARD_ACT =
  /\b(?:shovell?(?:ed|ing|s)?|snow angels?|driveways?|mow(?:ed|ing|s)?|rak(?:e|ed|ing|es)|rakeathon)\b/i;

const HOME_FIX =
  /\b(?:porch(?:es)?|roofs?|ramps?|windows?|hvac|heating|cooling|hot water|steps|railings?|decks?|homes?|houses?)\b/i;

const HOME_VERB =
  /\b(?:rebuilt|rebuilding|repaired|repairs?|repairing|replaced|replacing|fixed|fixing|built|tarped|tarps?|winteriz(?:e|ed|ing))\b/i;

const MEAL_ACT = /\b(?:meals?|dinners?|casseroles?|groceries|cooked|cooking|food)\b/i;

const DELIVERED = /\b(?:deliver(?:ed|ing|s)?|to the door|prepaid|at home|to homes|to their homes|homebound)\b/i;

const MASS_SERVE =
  /\b(?:[5-9]\d{2,}|[1-9]\d{3,}|thousands?)\b[\s\S]{0,40}\b(?:meals?|dinners?|plates?|guests|people|neighbors|families)\b|\b(?:meals?|dinners?|plates?|guests|people)\b[\s\S]{0,40}\b(?:[5-9]\d{2,}|[1-9]\d{3,}|thousands?)\b|\b(?:banquet|gala|tops \$|record \$)\b/i;

const PUBLIC_BUILDING =
  /\b(?:librar(?:y|ies)|parks?|playgrounds?|schools?|canals?|shopfronts?|bandstands?|headstones?|graves?|fields?|greenways?|museums?)\b/i;

const PERSON =
  /\b(?:neighbou?rs?|seniors?|elderly|older|veterans?|famil(?:y|ies)|homeowners?|disabled|disabilit(?:y|ies)|resident|safe house|farmer|grandparent)\b/i;

const YOUTH = /\b(?:teens?|students?|kid|kids|children|10-year-old|graders?)\b/i;

const RESCUE_LEAD =
  /\b(?:porch fire|house fire|flames|extrication|cpr|paramedics?|firefighters?|battalion|crews freed|officers brought)\b/i;

const editorSchema = z
  .object({
    pin: z.array(slugSchema),
    exclude: z.array(slugSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    for (const key of ["pin", "exclude"] as const) {
      const seen = new Set<string>();
      for (const slug of data[key]) {
        if (seen.has(slug)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [key], message: `Duplicate slug ${slug}` });
        }
        seen.add(slug);
      }
    }
    for (const slug of data.pin) {
      if (data.exclude.includes(slug)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pin"],
          message: `${slug} is listed in both pin and exclude`,
        });
      }
    }
  });

export type ValentinesEditorConfig = z.infer<typeof editorSchema>;

export type ValentinesStory = Story;

export type ValentinesPick = {
  story: ValentinesStory;
  pinned: boolean;
  score: number;
};

export type ValentinesStateGroup = {
  state: StateInfo;
  stories: ValentinesPick[];
};

export type ValentinesPlaceGroup = {
  label: string;
  stories: ValentinesPick[];
};

export type ValentinesKidStory = {
  story: ValentinesStory;
  question: string;
  pinned: boolean;
};

export type ValentinesCard = {
  prompt: (typeof VALENTINES_CARD_PROMPTS)[number];
  story: ValentinesStory;
  blurb: string;
};

export type ValentinesHub = {
  groups: ValentinesStateGroup[];
  other: ValentinesPlaceGroup[];
  stories: ValentinesStory[];
  kids: ValentinesKidStory[];
  cards: ValentinesCard[];
  stateCount: number;
  pinErrors: string[];
  imageStory?: ValentinesStory;
  latest?: string;
};

export function loadValentinesEditorConfig(): ValentinesEditorConfig {
  const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")) as unknown;
  return parseValentinesEditorConfig(raw);
}

export function parseValentinesEditorConfig(raw: unknown): ValentinesEditorConfig {
  return editorSchema.parse(raw);
}

export function valentinesLead(story: Pick<Story, "title" | "shortTitle" | "dek" | "kidSummary">): string {
  return [story.title, story.shortTitle, story.dek, story.kidSummary].filter(Boolean).join("\n");
}

/** Title, short title, and deck only. A kid summary can explain a word without qualifying the story. */
export function valentinesClaim(story: Pick<Story, "title" | "shortTitle" | "dek">): string {
  return [story.title, story.shortTitle, story.dek].filter(Boolean).join("\n");
}

/** Why a story cannot appear, including as a pin. Undefined means the filter allows it. */
export function valentinesBlockReason(story: Story): string | undefined {
  const heavy = heavyNewsReason(story);
  if (heavy) return `content filter (${heavy})`;
  const lead = valentinesLead(story);
  if (TITLE_TRAGEDY.test(story.title)) return "content filter (tragedy in the headline)";
  if (DEK_TRAGEDY.test(`${story.dek}\n${story.kidSummary ?? ""}`)) return "content filter (tragedy in the deck)";
  if (EXTRA_HARM.test(lead)) return "content filter (harm)";
  if (story.category === "science" || story.category === "health-tech") return "content filter (not a neighbor story)";
  if (/\b(?:snap|restaurant meals program)\b/i.test(lead)) return "content filter (benefits program)";
  if (isDutyRescue(story, lead)) return "content filter (on-duty rescue)";
  if (isWildlifeOnly(story)) return "content filter (wildlife)";
  return undefined;
}

function isDutyRescue(story: Story, lead: string): boolean {
  if (story.tags.includes("home-repairs") || story.tags.includes("neighbors")) return false;
  if (story.tags.some((tag) => DUTY_TAGS.has(tag))) return true;
  if (RESCUE_LEAD.test(lead) && !NEIGHBOR_WORD.test(story.title)) return true;
  return false;
}

function isWildlifeOnly(story: Story): boolean {
  return story.category === "animals" || story.tags.some((tag) => WILD_TAGS.has(tag));
}

function neighborFrame(story: Story, lead: string): boolean {
  return story.tags.includes("neighbors") || story.tags.includes("home-repairs") || NEIGHBOR_WORD.test(lead);
}

function countableLead(lead: string): string {
  return lead.replace(/(\d),(\d)/g, "$1$2");
}

/**
 * Tags plus the public lead. The story body is not searched, so a passing
 * mention does not qualify. Each lane is a practical kindness for someone
 * nearby: snow or yard work, a home repair, a meal taken to a person, or a
 * young person helping an older neighbor.
 */
export function valentinesLane(story: Story): "yard" | "home" | "meal" | "youth" | "showed-up" | undefined {
  const lead = valentinesClaim(story);
  const counted = countableLead(lead);
  if (/\b(?:\d{4,}|\d{1,3}(?:,\d{3})+)\b/.test(lead) && MEAL_ACT.test(lead) && !HOME_FIX.test(lead) && !YARD_ACT.test(lead)) {
    return undefined;
  }
  if (!neighborFrame(story, lead) && !story.tags.includes("seniors") && !story.tags.includes("home-repairs") && !/\b(?:lawns?|yards?)\b/i.test(lead)) {
    return undefined;
  }
  if (PUBLIC_BUILDING.test(lead) && !story.tags.includes("home-repairs")) return undefined;
  if (/\b(?:haunted house|porchfest|pets?|dogs?|cats?|kittens?|nest boxes?|bird boxes?)\b/i.test(story.title)) return undefined;
  if (/\b\d{4,}\b/.test(counted) && MEAL_ACT.test(lead) && !YARD_ACT.test(lead) && !story.tags.includes("home-repairs")) return undefined;

  const yard =
    YARD_ACT.test(lead) &&
    (neighborFrame(story, lead) || story.tags.includes("seniors") || /\b(?:lawns?|yards?|walks?|homes?)\b/i.test(lead)) &&
    !RESCUE_LEAD.test(lead);
  if (yard) return "yard";

  const home =
    (story.tags.includes("home-repairs") || HOME_VERB.test(lead)) &&
    HOME_FIX.test(lead) &&
    PERSON.test(lead) &&
    !PUBLIC_BUILDING.test(lead);
  if (home) return "home";

  const personalMeal =
    MEAL_ACT.test(lead) &&
    (neighborFrame(story, lead) || story.tags.includes("seniors")) &&
    (DELIVERED.test(lead) || /\b(?:casseroles?|angel meals?|dinner for seniors)\b/i.test(lead)) &&
    !MASS_SERVE.test(counted);
  if (personalMeal) return "meal";

  const youthAndElder =
    YOUTH.test(lead) &&
    /\b(?:seniors?|elderly|grandparent|nursing home)\b/i.test(lead) &&
    (MEAL_ACT.test(lead) || YARD_ACT.test(lead) || HOME_VERB.test(lead)) &&
    !MASS_SERVE.test(counted);
  if (youthAndElder) return "youth";

  const showedUp =
    /\b(?:rallied|step(?:ped)? in|pitched in)\b/i.test(lead) &&
    NEIGHBOR_WORD.test(lead) &&
    /\b(?:famil(?:y|ies)|seniors?|elderly|meals?|dinners?|roofs?|porch(?:es)?|windows?)\b/i.test(lead) &&
    !MASS_SERVE.test(counted);
  if (showedUp) return "showed-up";

  return undefined;
}

export function valentinesAutoMatch(story: Story): boolean {
  return valentinesLane(story) !== undefined;
}

export function valentinesScore(story: Story): number {
  const lead = valentinesLead(story);
  let score = 0;
  if (story.tags.includes("neighbors")) score += 12;
  if (story.tags.includes("home-repairs")) score += 10;
  if (story.tags.includes("seniors")) score += 6;
  if (story.tags.includes("community-meals")) score += 4;
  if (story.tags.includes("kindness")) score += 3;
  if (story.tags.includes("volunteers")) score += 2;
  if (/\b(?:shovell?(?:ed|ing|s)?|snow angels?|driveways?)\b/i.test(lead)) score += 8;
  if (/\b(?:rebuilt|rebuilding|porch(?:es)?|ramps?|roofs?)\b/i.test(lead)) score += 6;
  if (/\b(?:rak(?:ed|ing|es)|mow(?:ed|ing|s)?)\b/i.test(lead)) score += 5;
  if (/\b(?:meals?|dinners?|casseroles?|groceries|cooked|cooking)\b/i.test(lead)) score += 4;
  if (/\b(?:rallied|rallying)\b/i.test(lead)) score += 6;
  if (story.tags.includes("kids") || story.tags.includes("students") || /\b(?:teens?|students?)\b/i.test(lead)) score += 2;
  if (story.kidFriendly) score += 1;
  return score;
}

export function valentinesStoryQualifies(story: Story, config: ValentinesEditorConfig): boolean {
  if (story.draft || config.exclude.includes(story.slug) || valentinesBlockReason(story)) return false;
  if (config.pin.includes(story.slug)) return true;
  return valentinesAutoMatch(story);
}

function comparePicks(a: ValentinesPick, b: ValentinesPick): number {
  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
  if (a.score !== b.score) return b.score - a.score;
  if (a.story.date !== b.story.date) return a.story.date < b.story.date ? 1 : -1;
  return a.story.title.localeCompare(b.story.title);
}

/** First one or two sentences, and only when they are a verbatim prefix of the kid summary. */
export function valentinesBlurb(summary: string): string {
  const text = summary.replace(/\s+/g, " ").trim();
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const two = sentences.slice(0, 2).join(" ");
  if (two && text.startsWith(two)) return two;
  return text;
}

function kidQuestion(story: Story): string | undefined {
  const question = story.kidQuestions?.[0]?.trim();
  return question || undefined;
}

function pickCards(kids: ValentinesKidStory[]): ValentinesCard[] {
  const ranked = [...kids].sort((a, b) => {
    const score = valentinesScore(b.story) - valentinesScore(a.story);
    if (score !== 0) return score;
    if (a.story.date !== b.story.date) return a.story.date < b.story.date ? 1 : -1;
    return a.story.title.localeCompare(b.story.title);
  });
  const chosen: ValentinesKidStory[] = [];
  const seenStates = new Set<string>();
  for (const item of ranked) {
    if (chosen.length >= VALENTINES_CARD_MAX) break;
    const code = item.story.country === "US" ? item.story.state : item.story.country;
    if (code && seenStates.has(code)) continue;
    if (code) seenStates.add(code);
    chosen.push(item);
  }
  for (const item of ranked) {
    if (chosen.length >= VALENTINES_CARD_MAX) break;
    if (chosen.some((picked) => picked.story.slug === item.story.slug)) continue;
    chosen.push(item);
  }
  return chosen.slice(0, VALENTINES_CARD_MAX).map((item, index) => ({
    prompt: VALENTINES_CARD_PROMPTS[index] ?? VALENTINES_CARD_PROMPTS[0],
    story: item.story,
    blurb: valentinesBlurb(item.story.kidSummary ?? ""),
  }));
}

export function buildValentinesHub(stories: Story[], config: ValentinesEditorConfig): ValentinesHub {
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const pinErrors: string[] = [];

  function known(slug: string, list: "pin" | "exclude"): Story | undefined {
    const story = bySlug.get(slug);
    if (!story) {
      pinErrors.push(`${list}: unknown slug ${slug}`);
      return undefined;
    }
    if (story.draft) {
      pinErrors.push(`${list}: ${slug} is a draft`);
      return undefined;
    }
    return story;
  }

  for (const slug of config.exclude) known(slug, "exclude");
  for (const slug of config.pin) {
    const story = known(slug, "pin");
    if (!story) continue;
    const blocked = valentinesBlockReason(story);
    if (blocked) pinErrors.push(`pin: ${slug} is blocked by the ${blocked}`);
  }

  const picks: ValentinesPick[] = [];
  for (const story of stories) {
    if (!valentinesStoryQualifies(story, config)) continue;
    picks.push({
      story,
      pinned: config.pin.includes(story.slug),
      score: valentinesScore(story),
    });
  }
  picks.sort(comparePicks);

  const byState = new Map<string, ValentinesPick[]>();
  const other = new Map<string, ValentinesPick[]>();
  for (const pick of picks) {
    const story = pick.story;
    if (story.country === "US" && story.state) {
      const state = getStateByCode(story.state);
      if (state) {
        const list = byState.get(state.code) ?? [];
        list.push(pick);
        byState.set(state.code, list);
        continue;
      }
    }
    const label = story.country === "US" ? "United States" : countryName(story.country);
    const list = other.get(label) ?? [];
    list.push(pick);
    other.set(label, list);
  }

  const groups: ValentinesStateGroup[] = STATES.filter((state) => byState.has(state.code)).map((state) => ({
    state,
    stories: byState.get(state.code) ?? [],
  }));

  const otherGroups: ValentinesPlaceGroup[] = [...other.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, list]) => ({ label, stories: list }));

  const kids: ValentinesKidStory[] = [];
  for (const pick of picks) {
    const question = kidQuestion(pick.story);
    if (!pick.story.kidFriendly || !pick.story.kidSummary || !question) continue;
    kids.push({ story: pick.story, question, pinned: pick.pinned });
  }

  const listed = picks.map((pick) => pick.story);
  const latest = listed.map((story) => story.date).sort().at(-1);
  const imageStory = [...picks].sort(comparePicks)[0]?.story;

  return {
    groups,
    other: otherGroups,
    stories: listed,
    kids,
    cards: pickCards(kids),
    stateCount: groups.length,
    pinErrors,
    imageStory,
    latest,
  };
}

let cache: ValentinesHub | null = null;

export function getValentinesHub(): ValentinesHub {
  if (process.env.NODE_ENV === "production" && cache) return cache;
  const hub = buildValentinesHub(getPublishedStories(), loadValentinesEditorConfig());
  if (hub.pinErrors.length) {
    throw new Error(`Valentine's 2027 config:\n- ${hub.pinErrors.join("\n- ")}`);
  }
  cache = hub;
  return hub;
}

export function valentinesBannerVisible(now = new Date()): boolean {
  const day = calendarDay(VALENTINES_BANNER_WINDOW.timeZone, now);
  return dateInRange(day, VALENTINES_BANNER_WINDOW.start, VALENTINES_BANNER_WINDOW.end);
}

export function valentinesJsonLd(hub: ValentinesHub, path = VALENTINES_PATH) {
  const url = absoluteUrl(path);
  const title = path === VALENTINES_PRINT_PATH ? VALENTINES_PRINT_TITLE : VALENTINES_TITLE;
  const description = path === VALENTINES_PRINT_PATH ? VALENTINES_PRINT_DESCRIPTION : VALENTINES_DESCRIPTION;
  const listed = (path === VALENTINES_PRINT_PATH ? hub.cards.map((card) => card.story) : hub.stories).slice(0, 40);
  const served = hub.imageStory ? openGraphImage(hub.imageStory) : undefined;
  const image = served ? absoluteUrl(served.url) : undefined;
  const crumbName = path === VALENTINES_PRINT_PATH ? VALENTINES_PRINT_TITLE : "Love Thy Neighbor";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Article", "CollectionPage"],
        "@id": `${url}#article`,
        headline: title,
        name: title,
        description,
        url,
        mainEntityOfPage: url,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        ...(hub.latest ? { datePublished: publishedIso(hub.latest), dateModified: publishedIso(hub.latest) } : {}),
        ...(image
          ? {
              image,
              primaryImageOfPage: { "@type": "ImageObject", url: image },
            }
          : {}),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: listed.length,
          itemListElement: listed.map((story, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: story.title,
            url: absoluteUrl(`/story/${story.slug}`),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Today", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Love Thy Neighbor", item: absoluteUrl(VALENTINES_PATH) },
          ...(path === VALENTINES_PRINT_PATH
            ? [{ "@type": "ListItem", position: 3, name: crumbName, item: url }]
            : []),
        ],
      },
    ],
  };
}
