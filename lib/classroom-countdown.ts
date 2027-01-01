/**
 * Last Day Before Winter Break classroom countdown.
 *
 * /classroom/countdown redirects to the edition for the current Mountain Time
 * year, or the latest edition when that year has none.
 * /classroom/countdown/2026 is the presenter.
 *
 * Ten published stories from that year. A story has to be a Year in Review
 * pick or on the kids feed, and it has to clear the same kid-safe bar the
 * Kids, Teens, and Holiday Break pages use:
 * - kids feed: kid-friendly, a read-aloud summary, and at least two questions
 * - classroom-ready, and the morning-announcement read-aloud check
 * - table-talk block: illness, death framing, politics, crime, violence,
 *   use of force, shooting
 * - teen safety: those harms plus injury, scandal, gambling, and substances
 *
 * The holiday-break "danger" list is not applied. It rejects the words
 * "firefighter" and "fell into", which would drop a completed rescue. A
 * rescue that fails the illness, death, crime, or injury checks still stays off.
 *
 * Editor pins in data/classroom-countdown-2026.json are the first slides,
 * from rank 10 downward. A pin cannot put back a story the filter rejected.
 * Leave pins empty to keep the automatic ten.
 *
 * Publishing:
 * - Before publishOn (December 14, 2026, America/Denver) the page renders,
 *   sends noindex, stays out of the sitemap, and is not linked.
 * - From publishOn through the last school day it is indexable. The sitemap
 *   and the classroom and kids links follow the next build. The robots tag
 *   follows the clock.
 * - After the last school day the countdown is over. The page stays
 *   reachable, sends noindex, leaves the sitemap, and is not linked.
 * - COUNTDOWN_PREVIEW forces the published state. Leave it false.
 *   A preview query does not change robots.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { isClassroomReady } from "./classroom-pack";
import { isFirstResponderCandidate } from "./first-responders-day";
import { getKidStories } from "./kids";
import { sentencesOf, isSuitableAnnouncementStory } from "./morning-announcements";
import { absoluteUrl } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { tableTalkBlockReason } from "./table-talk";
import { teenBlockReason } from "./teens";
import { mountainDay, MOUNTAIN_TIME_ZONE } from "./weeks";
import { getYearInReview, yearInReviewBaseScore } from "./year-in-review";
import { BINGO_PATH, BREAK_INDEX_PATH } from "./break-pack";

export const COUNTDOWN_INDEX_PATH = "/classroom/countdown";
export const COUNTDOWN_TIME_ZONE = MOUNTAIN_TIME_ZONE;
export const COUNTDOWN_SIZE = 10;
export const COUNTDOWN_SECONDS = 60;

/** Leave false. A true value would index and link the page before publishOn. */
export const COUNTDOWN_PREVIEW = false;

export const COUNTDOWN_TITLE = "Last Day Before Winter Break";
export const COUNTDOWN_DESCRIPTION =
  "A 10-minute classroom countdown of 10 kid-safe stories from 2026, with a one-page handout to print.";

export const COUNTDOWN_EDITIONS = [
  {
    year: 2026,
    publishOn: "2026-12-14",
    schoolDays: ["2026-12-18", "2026-12-19"],
  },
] as const;

export type CountdownEdition = (typeof COUNTDOWN_EDITIONS)[number];

export const COUNTDOWN_LANES = ["responders", "science", "kids", "animals", "world"] as const;
export type CountdownLane = (typeof COUNTDOWN_LANES)[number];

export const COUNTDOWN_LANE_LABEL: Record<CountdownLane, string> = {
  responders: "First-responder rescue",
  science: "Science and space",
  kids: "Kids doing good",
  animals: "Animals",
  world: "World",
};

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug");

const editorSchema = z
  .object({
    pins: z.array(slugSchema).max(COUNTDOWN_SIZE),
    exclude: z.array(slugSchema),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenPins = new Set<string>();
    for (const slug of data.pins) {
      if (seenPins.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pins"], message: `Duplicate pin ${slug}` });
      }
      seenPins.add(slug);
    }
    const seenExclude = new Set<string>();
    for (const slug of data.exclude) {
      if (seenExclude.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `Duplicate exclude ${slug}` });
      }
      seenExclude.add(slug);
      if (seenPins.has(slug)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["exclude"], message: `${slug} is both pinned and excluded` });
      }
    }
  });

export type CountdownEditorConfig = z.infer<typeof editorSchema>;

export type CountdownGate = {
  now?: Date;
  preview?: boolean;
};

export type CountdownPick = {
  story: Story;
  rank: number;
  lane: CountdownLane;
  pinned: boolean;
  inYearInReview: boolean;
  inKidsFeed: boolean;
  climax: number;
};

export type ClassroomCountdown = {
  year: number;
  path: string;
  title: string;
  description: string;
  stories: CountdownPick[];
  latest?: string;
  errors: string[];
};

const SPACE_WORD = /\b(?:planetarium|astronauts?|spacecraft|bepicolombo|outer space|solar system)\b/i;
const SPACE_PLANET = /\b(?:mercury|mars|venus|jupiter)\b/i;
const SPACE_CONTEXT = /\b(?:planet|orbit|probe|nasa|astronom)/i;
const RESPONDER_ROLE = /\b(?:firefighters?|fire crews?|rescuers?|searchers?|search crews?|rangers?|paramedics?|lifeguards?|coast guard)\b/i;
const RESPONDER_ACT = /\b(?:pulled|carried|lifted|freed|led|walked|brought|hoisted|found|revived|rescued)\b/i;
const CHILD_WORD = /\b(?:kids?|children|graders?|pupils?|\d+-year-olds?)\b/i;
const CHILD_DOING =
  /\b(?:write|wrote|published|opened|learned|sailed|wove|built|mapped|raised|collected|packed|planted|gave|donated|formed|signed|helped)\b/i;
/** "Université" does not end on a word boundary in plain JavaScript, so match the stem. */
const COLLEGE = /universit|college students/i;
const THUMBS = /^(?:would you|do you|have you|did you|can you|could you|are you|is it)\b/i;

export function countdownPath(year: number): string {
  return `${COUNTDOWN_INDEX_PATH}/${year}`;
}

export function countdownEdition(year: number): CountdownEdition | undefined {
  return COUNTDOWN_EDITIONS.find((edition) => edition.year === year);
}

export function isCountdownEdition(year: number): year is CountdownEdition["year"] {
  return Boolean(countdownEdition(year));
}

function gatePreview(gate: CountdownGate): boolean {
  return gate.preview ?? COUNTDOWN_PREVIEW;
}

/** The edition a /classroom/countdown visit should open. */
export function countdownEditionForDay(day = mountainDay()): CountdownEdition {
  const year = Number(day.slice(0, 4));
  const match = COUNTDOWN_EDITIONS.find((edition) => edition.year === year);
  if (match) return match;
  const earlier = COUNTDOWN_EDITIONS.filter((edition) => edition.year <= year);
  return earlier[earlier.length - 1] ?? COUNTDOWN_EDITIONS[COUNTDOWN_EDITIONS.length - 1];
}

export function countdownCurrentPath(day = mountainDay()): string {
  return countdownPath(countdownEditionForDay(day).year);
}

export function countdownLastSchoolDay(year: number): string | undefined {
  const edition = countdownEdition(year);
  return edition?.schoolDays[edition.schoolDays.length - 1];
}

export function countdownSeasonOver(year: number, gate: CountdownGate = {}): boolean {
  const last = countdownLastSchoolDay(year);
  if (!last) return false;
  return mountainDay(gate.now) > last;
}

export function countdownIndexable(year: number, gate: CountdownGate = {}): boolean {
  const edition = countdownEdition(year);
  if (!edition) return false;
  if (gatePreview(gate)) return true;
  const day = mountainDay(gate.now);
  const last = countdownLastSchoolDay(year);
  return day >= edition.publishOn && (!last || day <= last);
}

/** True when the classroom index and the kids page should link this countdown. */
export function countdownLinked(gate: CountdownGate = {}): boolean {
  const edition = countdownEditionForDay(mountainDay(gate.now));
  return countdownIndexable(edition.year, gate);
}

export function countdownRobots(year: number, gate: CountdownGate = {}) {
  if (countdownIndexable(year, gate)) {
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

export function countdownConfigPath(year: number): string {
  return path.join(process.cwd(), "data", `classroom-countdown-${year}.json`);
}

export function parseCountdownEditorConfig(value: unknown): CountdownEditorConfig {
  const result = editorSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Classroom countdown config: ${details}`);
  }
  return result.data;
}

export function loadCountdownEditorConfig(year: number): CountdownEditorConfig {
  const file = countdownConfigPath(year);
  if (!fs.existsSync(file)) throw new Error(`Missing ${path.relative(process.cwd(), file)}`);
  return parseCountdownEditorConfig(JSON.parse(fs.readFileSync(file, "utf8")));
}

/**
 * Why a story cannot be projected to a K-8 class, or undefined when it can.
 * Pins use this same check. They cannot bypass it.
 */
export function countdownBlockReason(story: Story): string | undefined {
  if (story.draft) return "draft";
  if (!story.kidFriendly || !story.kidSummary?.trim() || (story.kidQuestions?.length ?? 0) < 2) return "not-kids";
  if (!isClassroomReady(story)) return "not-ready";
  if (!isSuitableAnnouncementStory(story)) return "not-read-aloud";
  const talk = tableTalkBlockReason(story);
  if (talk) return talk;
  const teen = teenBlockReason(story);
  if (teen) return teen;
  return undefined;
}

export function isCountdownResponder(story: Pick<Story, "title" | "tags" | "draft">): boolean {
  if (!isFirstResponderCandidate(story)) return false;
  return RESPONDER_ROLE.test(story.title) && RESPONDER_ACT.test(story.title);
}

export function isCountdownSpace(story: Pick<Story, "title" | "dek" | "tags">): boolean {
  if (story.tags.includes("space")) return true;
  const lead = `${story.title}\n${story.dek}`;
  if (SPACE_WORD.test(lead)) return true;
  return SPACE_PLANET.test(lead) && SPACE_CONTEXT.test(lead);
}

export function isCountdownScience(story: Pick<Story, "title" | "dek" | "tags" | "category">): boolean {
  return story.category === "science" || isCountdownSpace(story);
}

/**
 * Children acting, from the headline.
 * A library that "opened" and mentions a children's room does not count.
 * A university program does not count, even when neighborhood kids are invited.
 */
export function isCountdownKidsDoingGood(story: Pick<Story, "title" | "dek">): boolean {
  const lead = `${story.title}\n${story.dek}`;
  if (COLLEGE.test(lead)) return false;
  if (CHILD_WORD.test(story.title) && (CHILD_DOING.test(story.title) || CHILD_DOING.test(story.dek))) return true;
  return /\bstudents\b/i.test(story.title) && CHILD_WORD.test(story.dek) && CHILD_DOING.test(lead);
}

export function countdownLanes(story: Story): CountdownLane[] {
  const lanes: CountdownLane[] = [];
  if (isCountdownResponder(story)) lanes.push("responders");
  if (isCountdownScience(story)) lanes.push("science");
  if (isCountdownKidsDoingGood(story)) lanes.push("kids");
  if (story.category === "animals") lanes.push("animals");
  if (story.country !== "US") lanes.push("world");
  return lanes;
}

export function countdownPrimaryLane(story: Story): CountdownLane {
  return countdownLanes(story)[0] ?? (story.country !== "US" ? "world" : "kids");
}

/** The read-aloud line. The kid summary's first sentence, or the dek when that sentence is long. */
export function countdownReadAloud(story: Pick<Story, "dek" | "kidSummary">): string {
  const summary = story.kidSummary?.trim();
  if (summary) {
    const first = (sentencesOf(summary)[0] ?? summary).trim();
    if (first.length <= 280) return first;
  }
  return countdownOneLiner(story);
}

/** One complete sentence for the handout, the shorter of the dek and the read-aloud line. */
export function countdownOneLiner(story: Pick<Story, "dek" | "kidSummary">): string {
  const dek = story.dek.trim();
  const summary = story.kidSummary?.trim();
  const first = summary ? (sentencesOf(summary)[0] ?? summary).trim() : "";
  const options = [dek, first].filter(Boolean);
  options.sort((a, b) => a.length - b.length || a.localeCompare(b));
  return options[0] ?? dek;
}

export function countdownPrompt(story: Pick<Story, "kidQuestions">): { label: "Thumbs up if..." | "Turn and talk"; text: string } {
  const text = (story.kidQuestions ?? []).map((question) => question.trim()).find(Boolean) ?? "";
  return { label: THUMBS.test(text) ? "Thumbs up if..." : "Turn and talk", text };
}

export function countdownShareLinks(): { bingo: string; breakPack: string; subscribe: string } {
  return {
    bingo: BINGO_PATH,
    breakPack: BREAK_INDEX_PATH,
    subscribe: absoluteUrl("/subscribe"),
  };
}

function climaxScore(story: Story, inYearInReview: boolean): number {
  return yearInReviewBaseScore(story) + (inYearInReview ? 20 : 0);
}

function storyTopic(story: Story): string {
  const title = story.title.toLowerCase();
  if (/\blibrar|\bbooks?\b/.test(title)) return "books";
  if (/\b(?:students?|school|graders?|pupils?)\b/.test(title)) return "school";
  if (/\b(?:seed|tree|forest|plant)\b/.test(title)) return "plants";
  return story.category;
}

function pickScore(
  story: Story,
  inYearInReview: Set<string>,
  countries: Set<string>,
  lane: CountdownLane,
  picked: { story: Story; lane: CountdownLane }[],
): number {
  let score = climaxScore(story, inYearInReview.has(story.slug));
  if (!countries.has(story.country)) score += 3;
  if (lane !== "world") return score;
  const lead = `${story.title}\n${story.dek}`;
  if (story.category === "community") score += 8;
  if (/\b(?:kids?|children|graders?|pupils?|schoolchildren)\b/i.test(lead) && !COLLEGE.test(lead)) score += 6;
  if (picked.some((item) => item.lane === "world" && storyTopic(item.story) === storyTopic(story))) score -= 12;
  return score;
}

function betterPick(
  a: Story,
  b: Story,
  inYearInReview: Set<string>,
  countries: Set<string>,
  lane: CountdownLane,
  picked: { story: Story; lane: CountdownLane }[],
): boolean {
  const score = pickScore(a, inYearInReview, countries, lane, picked) - pickScore(b, inYearInReview, countries, lane, picked);
  if (score) return score > 0;
  if (a.date !== b.date) return a.date > b.date;
  return a.slug < b.slug;
}

function bestOf(
  list: Story[],
  inYearInReview: Set<string>,
  countries: Set<string>,
  lane: CountdownLane,
  picked: { story: Story; lane: CountdownLane }[],
): Story | undefined {
  let winner: Story | undefined;
  for (const story of list) {
    if (!winner || betterPick(story, winner, inYearInReview, countries, lane, picked)) winner = story;
  }
  return winner;
}

function takeStory(
  picked: { story: Story; lane: CountdownLane }[],
  used: Set<string>,
  countries: Set<string>,
  lane: CountdownLane,
  list: Story[],
  inYearInReview: Set<string>,
) {
  const choice = bestOf(
    list.filter((story) => !used.has(story.slug)),
    inYearInReview,
    countries,
    lane,
    picked,
  );
  if (!choice) return;
  picked.push({ story: choice, lane });
  used.add(choice.slug);
  countries.add(choice.country);
}

function selectAutomatic(eligible: Story[], inYearInReview: Set<string>): { story: Story; lane: CountdownLane }[] {
  const picked: { story: Story; lane: CountdownLane }[] = [];
  const used = new Set<string>();
  const countries = new Set<string>();
  const responders = eligible.filter(isCountdownResponder);
  takeStory(picked, used, countries, "responders", responders, inYearInReview);
  takeStory(picked, used, countries, "responders", responders, inYearInReview);
  const science = eligible.filter(isCountdownScience);
  takeStory(picked, used, countries, "science", eligible.filter(isCountdownSpace), inYearInReview);
  takeStory(
    picked,
    used,
    countries,
    "science",
    science.filter((story) => !isCountdownSpace(story)),
    inYearInReview,
  );
  if (picked.filter((item) => item.lane === "science").length < 2) {
    takeStory(picked, used, countries, "science", science, inYearInReview);
  }
  const kids = eligible.filter(isCountdownKidsDoingGood);
  takeStory(picked, used, countries, "kids", kids, inYearInReview);
  takeStory(picked, used, countries, "kids", kids, inYearInReview);
  const animals = eligible.filter((story) => story.category === "animals");
  takeStory(picked, used, countries, "animals", animals, inYearInReview);
  takeStory(picked, used, countries, "animals", animals, inYearInReview);
  const world = eligible.filter((story) => story.country !== "US");
  takeStory(picked, used, countries, "world", world, inYearInReview);
  takeStory(picked, used, countries, "world", world, inYearInReview);
  while (picked.length < COUNTDOWN_SIZE) {
    const rest = eligible.filter((story) => !used.has(story.slug));
    const choice = bestOf(rest, inYearInReview, countries, "world", picked);
    if (!choice) break;
    picked.push({ story: choice, lane: countdownPrimaryLane(choice) });
    used.add(choice.slug);
    countries.add(choice.country);
  }
  return picked;
}

function presentOrder(picks: CountdownPick[]): CountdownPick[] {
  if (picks.length < 2) {
    return picks.map((pick, index) => ({ ...pick, rank: picks.length - index }));
  }
  const best = picks.slice().sort((a, b) => b.climax - a.climax || a.story.slug.localeCompare(b.story.slug))[0];
  if (!best) return picks;
  const rest = picks.filter((pick) => pick.story.slug !== best.story.slug);
  const cycle: CountdownLane[] = ["science", "animals", "kids", "world", "responders"];
  const ordered: CountdownPick[] = [];
  const used = new Set<string>();
  function take(lane?: CountdownLane): CountdownPick | undefined {
    const options = rest.filter((pick) => !used.has(pick.story.slug) && (!lane || pick.lane === lane));
    options.sort((a, b) => a.climax - b.climax || a.story.slug.localeCompare(b.story.slug));
    return options[0];
  }
  for (let step = 0; ordered.length < rest.length && step < 40; step += 1) {
    const pick = take(cycle[step % cycle.length]) ?? take();
    if (!pick) break;
    used.add(pick.story.slug);
    ordered.push(pick);
  }
  ordered.push(best);
  return ordered.map((pick, index) => ({ ...pick, rank: ordered.length - index }));
}

export function buildClassroomCountdown(
  stories: Story[],
  config: CountdownEditorConfig,
  year: number,
  pool: { yearInReview: ReadonlySet<string>; kids: ReadonlySet<string> },
): ClassroomCountdown {
  const errors: string[] = [];
  const published = stories.filter((story) => !story.draft);
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  const eligible = published.filter((story) => {
    if (!story.date.startsWith(`${year}-`)) return false;
    if (!pool.yearInReview.has(story.slug) && !pool.kids.has(story.slug)) return false;
    return !countdownBlockReason(story);
  });
  const eligibleBySlug = new Map(eligible.map((story) => [story.slug, story]));

  for (const slug of config.exclude) {
    if (!bySlug.has(slug)) errors.push(`exclude: ${slug} is not a published story.`);
  }

  const pinned: CountdownPick[] = [];
  for (const slug of config.pins) {
    const story = bySlug.get(slug);
    if (!story) {
      errors.push(`pins: ${slug} is not a published story.`);
      continue;
    }
    if (!story.date.startsWith(`${year}-`)) {
      errors.push(`pins: ${slug} is not dated in ${year}.`);
      continue;
    }
    if (!pool.yearInReview.has(slug) && !pool.kids.has(slug)) {
      errors.push(`pins: ${slug} is not a Year in Review pick or a kids-feed story.`);
      continue;
    }
    const reason = countdownBlockReason(story);
    if (reason) {
      errors.push(`pins: ${slug} is blocked (${reason}).`);
      continue;
    }
    pinned.push({
      story,
      rank: 0,
      lane: countdownPrimaryLane(story),
      pinned: true,
      inYearInReview: pool.yearInReview.has(slug),
      inKidsFeed: pool.kids.has(slug),
      climax: climaxScore(story, pool.yearInReview.has(slug)),
    });
  }

  const used = new Set(pinned.map((pick) => pick.story.slug));
  const room = Math.max(0, COUNTDOWN_SIZE - pinned.length);
  const automatic = selectAutomatic(
    eligible.filter((story) => !used.has(story.slug) && !config.exclude.includes(story.slug)),
    new Set([...pool.yearInReview].filter((slug) => eligibleBySlug.has(slug))),
  ).slice(0, room);

  const autoPicks: CountdownPick[] = automatic.map((item) => ({
    story: item.story,
    rank: 0,
    lane: item.lane,
    pinned: false,
    inYearInReview: pool.yearInReview.has(item.story.slug),
    inKidsFeed: pool.kids.has(item.story.slug),
    climax: climaxScore(item.story, pool.yearInReview.has(item.story.slug)),
  }));

  const ordered =
    pinned.length === 0
      ? presentOrder(autoPicks)
      : [
          ...pinned,
          ...presentOrder(autoPicks),
        ].map((pick, index, list) => ({ ...pick, rank: list.length - index }));

  if (ordered.length < COUNTDOWN_SIZE) {
    errors.push(`${year} countdown has ${ordered.length} ${ordered.length === 1 ? "story" : "stories"}. It needs ${COUNTDOWN_SIZE}.`);
  }
  const slugs = ordered.map((pick) => pick.story.slug);
  if (new Set(slugs).size !== slugs.length) errors.push("The countdown lists a story twice.");

  const latest = ordered.map((pick) => pick.story.date).sort().at(-1);
  return {
    year,
    path: countdownPath(year),
    title: COUNTDOWN_TITLE,
    description: COUNTDOWN_DESCRIPTION,
    stories: ordered,
    latest,
    errors,
  };
}

const cache = new Map<number, ClassroomCountdown>();

export function getClassroomCountdown(year: number): ClassroomCountdown {
  if (!isCountdownEdition(year)) throw new Error(`${year} is not a classroom countdown edition.`);
  if (process.env.NODE_ENV === "production") {
    const cached = cache.get(year);
    if (cached) return cached;
  }
  const review = getYearInReview(year);
  const kids = new Set(getKidStories().filter((story) => story.date.startsWith(`${year}-`)).map((story) => story.slug));
  const countdown = buildClassroomCountdown(getPublishedStories(), loadCountdownEditorConfig(year), year, {
    yearInReview: new Set(review.stories.map((story) => story.slug)),
    kids,
  });
  if (countdown.errors.length) {
    throw new Error(`Classroom countdown ${year}:\n- ${countdown.errors.join("\n- ")}`);
  }
  cache.set(year, countdown);
  return countdown;
}

export function countdownPageUrl(year: number): string {
  return absoluteUrl(countdownPath(year));
}
