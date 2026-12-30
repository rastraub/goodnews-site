/**
 * Plain-text files for answer engines, in the llmstxt.org shape.
 * Both files are built from the same story and week data as the site.
 * They are static at deploy time, the same cadence as the RSS feeds.
 */
import { AMBASSADOR_DESCRIPTION, AMBASSADORS_PATH } from "./ambassador-tip";
import { NEW_YEAR_DESCRIPTION, NEW_YEAR_PATH, NEW_YEAR_TITLE } from "./new-year";
import { countryName } from "./countries";
import {
  CLASSROOM_INDEX_DESCRIPTION,
  CLASSROOM_INDEX_PATH,
  packQuestions,
  packVocabulary,
  packsToPrerender,
  whereInTheWorld,
  type ClassroomPack,
} from "./classroom-pack";
import { EXPLAINER_INDEX_DESCRIPTION, EXPLAINER_INDEX_PATH, explainerPath, getPublishedExplainers } from "./explainers";
import { currentHelp } from "./follow-ups";
import { HELP_KIND_LABEL } from "./help";
import { FEED_CACHE_CONTROL } from "./http-cache";
import { getKindnessChallenges, KINDNESS_INDEX_PATH } from "./kindness";
import { GOOD_NEWS_MAP_PATH } from "./map-path";
import { BEDTIME_PATH } from "./bedtime";
import { MORNING_ANNOUNCEMENTS_PATH } from "./morning-announcements";
import { placeLabel } from "./present";
import { quizzesToPrerender } from "./quiz";
import { absoluteUrl } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { stateName } from "./states";
import { TABLE_TALK_PATH, tableTalkDeck } from "./table-talk";
import { addDays, mountainDay, weeksToPrerender } from "./weeks";
import {
  FIRST_BABIES_2027_DESCRIPTION,
  FIRST_BABIES_2027_PATH,
  getFirstBabies2027Hub,
} from "./first-babies-2027";
import { FIRST_RESPONDERS_DAY_PATH, firstRespondersDescription, getFirstRespondersDayHub } from "./first-responders-day";
import { WORLD_KINDNESS_DESCRIPTION, WORLD_KINDNESS_PATH } from "./world-kindness-day";
import { SOLSTICE_DESCRIPTION, SOLSTICE_PATH, SOLSTICE_TITLE } from "./solstice";
import { TOP5_CARD_PATH } from "./top5-card";
import { ownerPlace, siteConfig } from "@/site.config";

export const LLMS_PATH = "/llms.txt";
export const LLMS_FULL_PATH = "/llms-full.txt";
export const WEEK_THIS_WEEK_PATH = "/week/this-week";
export const CLASSROOM_THIS_WEEK_PATH = "/classroom/this-week";

/** Stay under this so a crawler can fetch the full file in one response. */
export const LLMS_FULL_BYTE_CAP = 300 * 1024;

const RECENT_STORY_COUNT = 20;

function ownerPlacePhrase(): string {
  const place = ownerPlace();
  if (!place) return "";
  return `, in ${place.city}, ${place.state}`;
}

const SUMMARY = `${siteConfig.name} is a daily, nationwide and worldwide good-news site. It is owned by ${siteConfig.owner.name}${ownerPlacePhrase()}. Contact ${siteConfig.contactEmail}. Bylines are ${siteConfig.editor.name}. Each story is checked, linked to its sources, and includes a How to help. Kid-safe classroom packs are free for teachers and families.`;

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function headingText(value: string): string {
  return oneLine(value).replaceAll("#", "");
}

function mdLink(label: string, url: string): string {
  const safeLabel = oneLine(label).replaceAll("[", "(").replaceAll("]", ")");
  const safeUrl = url.replaceAll(" ", "%20").replaceAll("(", "%28").replaceAll(")", "%29");
  return `[${safeLabel}](${safeUrl})`;
}

function item(title: string, path: string, description: string): string {
  return `- ${mdLink(title, absoluteUrl(path))}: ${oneLine(description)}`;
}

function section(heading: string, lines: string[]): string {
  if (!lines.length) return "";
  return `## ${heading}\n\n${lines.join("\n")}`;
}

function markdownParagraphs(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => oneLine(block.replace(/\n/g, " ")))
    .filter(Boolean)
    .map((block) => (block.startsWith("#") ? `\\${block}` : block))
    .join("\n\n");
}

function latestLines(): string[] {
  const lines = [
    item("Today", "/", siteConfig.description),
    item(
      "Today's Top 5 in one image",
      TOP5_CARD_PATH,
      "A portrait image of today's five headlines, made to save or share in a group chat.",
    ),
  ];
  const week = weeksToPrerender().at(-1);
  if (week) {
    lines.push(
      item(
        "This week in good news",
        week.path,
        `The current weekly roundup, ${week.rangeLabel}. ${WEEK_THIS_WEEK_PATH} redirects to the newest roundup.`,
      ),
    );
  }
  const pack = packsToPrerender().at(-1);
  if (pack) {
    lines.push(
      item(
        "Good News Friday",
        pack.path,
        `The current classroom pack, ${pack.rangeLabel}. ${CLASSROOM_THIS_WEEK_PATH} redirects to the newest pack.`,
      ),
    );
  }
  lines.push(
    item(
      "Good news for kids",
      "/kids",
      "Classroom stories for teachers: a short summary and a few discussion questions, written for an adult to read with a class.",
    ),
    item(
      "Hometown Heroes",
      "/heroes",
      "Rescues, medical saves, and kindness from firefighters, police officers, EMTs, paramedics, 911 dispatchers, and search-and-rescue teams.",
    ),
    item(
      "Thank you, first responders",
      FIRST_RESPONDERS_DAY_PATH,
      firstRespondersDescription(getFirstRespondersDayHub().year),
    ),
    ...(getFirstBabies2027Hub().indexable
      ? [item("First babies of 2027", FIRST_BABIES_2027_PATH, FIRST_BABIES_2027_DESCRIPTION)]
      : []),
    item(
      "Good news around the world",
      "/world",
      "Verified, uplifting stories from countries outside the United States. Every story is checked and linked to its original source.",
    ),
    item(SOLSTICE_TITLE, SOLSTICE_PATH, SOLSTICE_DESCRIPTION),
    item("Good news near you", "/local", "Stories from all 50 states and Washington, D.C."),
    item(
      "Good News Map",
      GOOD_NEWS_MAP_PATH,
      "Recent verified good news in the United States, placed by city, with a link to each story.",
    ),
    item(
      "Good news by topic",
      "/topics",
      "Browse verified good news by topic, from animal rescue and libraries to schools, veterans, and wildlife.",
    ),
    item(NEW_YEAR_TITLE, NEW_YEAR_PATH, NEW_YEAR_DESCRIPTION),
  );
  const explainers = getPublishedExplainers();
  if (explainers.length) {
    lines.push(item("Good News Explainers", EXPLAINER_INDEX_PATH, EXPLAINER_INDEX_DESCRIPTION));
    for (const explainer of explainers) {
      lines.push(item(explainer.title, explainerPath(explainer.slug), explainer.dek));
    }
  }
  return lines;
}

function classroomLines(): string[] {
  const lines = [item("Good News Friday", CLASSROOM_INDEX_PATH, CLASSROOM_INDEX_DESCRIPTION)];
  for (const pack of packsToPrerender().slice(-4).reverse()) {
    lines.push(
      item(
        `Classroom pack, ${pack.rangeLabel}`,
        pack.path,
        pack.inProgress ? `This week's pack so far. ${pack.intro}` : pack.intro,
      ),
    );
  }
  lines.push(
    item("Good news for kids", "/kids", "Classroom stories with a short summary and discussion questions."),
    item(
      "Story of the day",
      "/kids/print",
      "A printable good-news story for teachers, with a short summary and discussion questions.",
    ),
    item(
      "Tonight's Good News",
      BEDTIME_PATH,
      "One gentle bedtime story, with a short read-aloud and a pillow question, for a grown-up to read with a young child.",
    ),
    item(
      "Good News Morning Announcements",
      MORNING_ANNOUNCEMENTS_PATH,
      "A ready-to-read good-news script for school morning announcements.",
    ),
    item("Kindness Ambassadors", AMBASSADORS_PATH, AMBASSADOR_DESCRIPTION),
  );
  if (getKindnessChallenges().length) {
    lines.push(
      item(
        "Kindness Challenge",
        KINDNESS_INDEX_PATH,
        "One small, free act of kindness each week for classrooms and families.",
      ),
    );
  }
  if (quizzesToPrerender().length) {
    lines.push(
      item(
        "Good News Quiz",
        "/quiz",
        "A weekly quiz on verified good news, with a kid mode and a printable copy for class.",
      ),
    );
  }
  if (tableTalkDeck().cards.length) {
    lines.push(
      item(
        "Good News Table Talk",
        TABLE_TALK_PATH,
        "Printable cards from real good-news stories, for a table or a classroom.",
      ),
    );
  }
  lines.push(item("World Kindness Day", WORLD_KINDNESS_PATH, WORLD_KINDNESS_DESCRIPTION));
  return lines;
}

function aboutLines(): string[] {
  return [
    item(
      "About",
      "/about",
      `${siteConfig.name} publishes verified good news from the United States and from other countries. Every story links to the original report.`,
    ),
    item(
      "Editorial standards",
      "/editorial-standards",
      `How ${siteConfig.name} chooses, checks, corrects, and labels stories.`,
    ),
    item("Corrections", "/corrections", "How to ask for a correction, and the public list of fixes already made."),
    item("Sources", "/sources", `The newsrooms credited on ${siteConfig.name}, with a link back to each site.`),
    item("Contact", "/contact", `How to reach the ${siteConfig.name} desk for a story tip, a correction, or a press question.`),
  ];
}

function recentStoryLines(): string[] {
  return getPublishedStories()
    .slice(0, RECENT_STORY_COUNT)
    .map((story) => item(story.title, `/story/${story.slug}`, story.dek));
}

function feedLines(): string[] {
  return [
    item("RSS", "/rss.xml", "The main RSS feed."),
    item("Atom", "/atom.xml", "The same latest stories, as Atom."),
    item("Sitemap", "/sitemap.xml", "The full sitemap of public pages."),
    item("News sitemap", "/news-sitemap.xml", "Stories from the last 48 hours."),
    item(
      "Full recent text",
      LLMS_FULL_PATH,
      "The last 7 days of published stories and the current classroom pack, as plain text.",
    ),
  ];
}

export function renderLlmsTxt(): string {
  const blocks = [
    `# ${siteConfig.name}`,
    `> ${oneLine(SUMMARY)}`,
    `The last 7 days of stories and the current classroom pack are in [plain text](${absoluteUrl(LLMS_FULL_PATH)}).`,
    section("Latest", latestLines()),
    section("Recent stories", recentStoryLines()),
    section("Classroom & families", classroomLines()),
    section("About & standards", aboutLines()),
    section("Feeds", feedLines()),
  ].filter(Boolean);
  return `${blocks.join("\n\n")}\n`;
}

function helpLine(story: Story): string | undefined {
  const help = currentHelp(story);
  if (!help.links.length) return undefined;
  const parts = help.links.map((link) => `${mdLink(link.label, link.url)} (${HELP_KIND_LABEL[link.kind]})`);
  const label = help.updatedOn ? "How to help now" : "How to help";
  return `${label}: ${parts.join(". ")}.`;
}

function sourceLines(story: Story): string[] {
  const lines = [`Source: ${mdLink(story.sourceName, story.sourceUrl)}`];
  for (const update of story.updates) {
    if (update.sourceName && update.sourceUrl) {
      lines.push(`Update source (${update.date}): ${mdLink(update.sourceName, update.sourceUrl)}`);
    }
  }
  return lines;
}

/** City and state for a U.S. story, or city and country everywhere else. */
function storyPlace(story: Story): string {
  if (story.country === "US") {
    const state = stateName(story.state);
    if (story.city && state) return `${story.city}, ${state}`;
  } else {
    const country = countryName(story.country);
    if (story.city && country) return `${story.city}, ${country}`;
  }
  return placeLabel(story);
}

function renderStory(story: Story, brief = false): string {
  const lines = [
    `## ${headingText(story.title)}`,
    "",
    `- Date: ${story.date}`,
    `- Place: ${storyPlace(story)}`,
    `- Canonical: ${absoluteUrl(`/story/${story.slug}`)}`,
    "",
    oneLine(story.dek),
  ];
  if (!brief) {
    const body = markdownParagraphs(story.body);
    if (body) lines.push("", body);
  }
  const help = helpLine(story);
  if (help) lines.push("", help);
  lines.push("", ...sourceLines(story));
  return lines.join("\n");
}

function renderPack(pack: ClassroomPack<Story>): string {
  const stories = pack.stories.map((story) => {
    const vocab = packVocabulary(story);
    const questions = packQuestions(story);
    const lines = [
      `### ${headingText(story.title)}`,
      "",
      `- Where: ${whereInTheWorld(story)}`,
      `- Date: ${story.date}`,
      `- Canonical: ${absoluteUrl(`/story/${story.slug}`)}`,
      "",
    ];
    if (story.kidSummary) lines.push("Read aloud:", "", oneLine(story.kidSummary), "");
    if (vocab) lines.push(`Vocabulary: ${oneLine(vocab.word)}. ${oneLine(vocab.definition)}`, "");
    if (questions.length) {
      lines.push("Discussion:", "");
      questions.forEach((question, index) => lines.push(`${index + 1}. ${oneLine(question)}`));
      lines.push("");
    }
    lines.push(`Source: ${mdLink(story.sourceName, story.sourceUrl)}`);
    return lines.join("\n");
  });
  return [
    "## Current classroom pack",
    "",
    headingText(pack.heading),
    "",
    `- Week of ${pack.rangeLabel}`,
    `- For Friday, ${pack.fridayLabel}`,
    `- URL: ${absoluteUrl(pack.path)}`,
    "",
    oneLine(pack.intro),
    "",
    `Teacher note: ${oneLine(pack.teacherNote)}`,
    "",
    stories.join("\n\n"),
    "",
    `Kindness challenge: ${oneLine(pack.challenge)}`,
  ].join("\n");
}

function storiesInWindow(today: string): Story[] {
  const start = addDays(today, -6);
  return getPublishedStories().filter((story) => story.date >= start && story.date <= today);
}

function renderFull(
  stories: Story[],
  pack: ClassroomPack<Story> | undefined,
  start: string,
  end: string,
  fullCount: number,
  omitted: number,
): string {
  const parts = [
    `# ${siteConfig.name}`,
    `> Stories published from ${start} through ${end} (America/Denver), plus the current classroom pack. Each item uses the summary already on the story, the canonical page, a How to help line when the story has one, and the source links.`,
  ];
  const shortened = Math.max(0, stories.length - fullCount);
  if (shortened > 0) {
    parts.push(
      "Older stories in this window keep the short summary so the file stays under 300 KB. Newer stories include the full summary.",
    );
  }
  if (omitted > 0) {
    const noun = omitted === 1 ? "story is" : "stories are";
    parts.push(`This file stays under 300 KB. ${omitted} older ${noun} omitted.`);
  }
  const count = stories.length === 1 ? "1 story" : `${stories.length} stories`;
  parts.push(`${count}.`);
  if (!stories.length) parts.push("No stories were published in this window.");
  stories.forEach((story, index) => parts.push(renderStory(story, index >= fullCount)));
  if (pack) parts.push(renderPack(pack));
  return `${parts.join("\n\n")}\n`;
}

export function renderLlmsFullTxt(today = mountainDay()): string {
  const start = addDays(today, -6);
  const all = storiesInWindow(today);
  const pack = packsToPrerender().at(-1);
  const sizeAt = (stories: Story[], fullCount: number, omitted: number) =>
    Buffer.byteLength(renderFull(stories, pack, start, today, fullCount, omitted), "utf8");

  let fullCount = all.length;
  if (sizeAt(all, all.length, 0) > LLMS_FULL_BYTE_CAP) {
    let low = 0;
    let high = all.length;
    fullCount = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (sizeAt(all, mid, 0) <= LLMS_FULL_BYTE_CAP) {
        fullCount = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
  }

  let included = all;
  let omitted = 0;
  if (sizeAt(all, fullCount, 0) > LLMS_FULL_BYTE_CAP) {
    let count = all.length;
    while (count > 0 && sizeAt(all.slice(0, count), Math.min(fullCount, count), all.length - count) > LLMS_FULL_BYTE_CAP) {
      count -= 1;
    }
    included = all.slice(0, count);
    omitted = all.length - count;
    fullCount = Math.min(fullCount, count);
  }

  let text = renderFull(included, pack, start, today, fullCount, omitted);
  if (Buffer.byteLength(text, "utf8") > LLMS_FULL_BYTE_CAP) {
    const note = "\n\n[Truncated to stay under 300 KB.]\n";
    text = `${text.slice(0, LLMS_FULL_BYTE_CAP - Buffer.byteLength(note, "utf8"))}${note}`;
  }
  return text.endsWith("\n") ? text : `${text}\n`;
}

/** 307 to the newest week page. A missing archive falls back to the index. */
export function redirectToLatest(path: string | undefined, fallback: string): Response {
  const destination = path ?? fallback;
  return new Response(`Redirecting to ${destination}\n`, {
    status: 307,
    headers: {
      Location: destination,
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": FEED_CACHE_CONTROL,
    },
  });
}
