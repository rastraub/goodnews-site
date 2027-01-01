/**
 * Pinterest pin images and Save links.
 *
 * The image route is /pin/{type}/{slug}. It is not under /api because
 * robots.txt disallows /api/, and Pinterest has to fetch the media URL.
 * The Save link is a plain anchor. No Pinterest script or tag is loaded.
 *
 * A story photo is painted only when openGraphImage would already serve that
 * file (the JPEG feeds prefer, or the WebP when no large JPEG exists).
 * The renderer transcodes WebP. A missing file becomes a text card.
 *
 * Subtitles use the ages already written for teachers: 6 to 11 on weekly
 * packs, 6 to 12 on kid stories. They do not introduce a new grade band.
 */
import type { Metadata } from "next";
import { BREAK_EDITIONS } from "@/data/break-editions";
import { siteConfig } from "@/site.config";
import { getCategory } from "./categories";
import { packByStart } from "./classroom-pack";
import {
  BINGO_DESCRIPTION,
  BINGO_PATH,
  BINGO_TITLE,
  breakEditionPath,
} from "./break-pack";
import { storyFeedImage } from "./feed-image";
import { explainerPath, getExplainer } from "./explainers";
import { homeschoolByStart } from "./homeschool";
import { getKidStories, storyOfTheDay } from "./kids";
import { publishedIso, storyModifiedIso, storyPublishedIso } from "./seo";
import { getPublishedStories, getStory, type Story } from "./stories";
import { TABLE_TALK_PATH, TABLE_TALK_TITLE, tableTalkDeck, tableTalkDescription, thanksgivingIso } from "./table-talk";
import { SITE_LAUNCH } from "./weeks";
import { wordSearchByStart } from "./word-search";

export const PIN_WIDTH = 1000;
export const PIN_HEIGHT = 1500;

export const PIN_TYPES = ["classroom", "printable", "explainer", "kids", "story"] as const;
export type PinType = (typeof PIN_TYPES)[number];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PinPhoto = { path: string; alt: string };

export type PinOgImage = {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
  type?: "image/jpeg" | "image/png" | "image/webp";
};

export type PinRecord = {
  type: PinType;
  slug: string;
  pagePath: string;
  imagePath: string;
  imageTitle: string;
  subtitle: string;
  pageTitle: string;
  description: string;
  saveText: string;
  publishedTime: string;
  modifiedTime?: string;
  photo?: PinPhoto;
};

export function isPinType(value: string): value is PinType {
  return (PIN_TYPES as readonly string[]).includes(value);
}

export function pinImagePath(type: PinType, slug: string): string {
  return `/pin/${type}/${slug}`;
}

/** Same clipping the printable story page already uses for its meta description. */
export function clipMetaDescription(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const space = slice.lastIndexOf(" ");
  return (space > 80 ? slice.slice(0, space) : slice).replace(/[,:;.\s]+$/, "");
}

export function fitPinTitle(title: string): { text: string; fontSize: number } {
  const clean = title.replace(/\s+/g, " ").trim();
  if (clean.length <= 48) return { text: clean, fontSize: 68 };
  if (clean.length <= 80) return { text: clean, fontSize: 54 };
  if (clean.length <= 120) return { text: clean, fontSize: 44 };
  const slice = clean.slice(0, 120);
  const space = slice.lastIndexOf(" ");
  const text = `${(space > 70 ? slice.slice(0, space) : slice).replace(/[,:;.\s]+$/, "")}…`;
  return { text, fontSize: 42 };
}

export function pinterestPageUrl(pagePath: string): string {
  const url = new URL(pagePath, siteConfig.url);
  url.searchParams.set("utm_source", "pinterest");
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", "pin");
  return url.toString();
}

export function pinterestSaveHref(pin: Pick<PinRecord, "pagePath" | "imagePath" | "saveText">): string {
  const params = new URLSearchParams({
    url: pinterestPageUrl(pin.pagePath),
    media: new URL(pin.imagePath, siteConfig.url).toString(),
    description: pin.saveText,
  });
  return `https://www.pinterest.com/pin/create/button/?${params.toString()}`;
}

export function pinOgImage(pin: Pick<PinRecord, "imagePath" | "imageTitle">): PinOgImage {
  return {
    url: pin.imagePath,
    width: PIN_WIDTH,
    height: PIN_HEIGHT,
    alt: pin.imageTitle,
    type: "image/png",
  };
}

export function applyPinMeta(meta: Metadata, pin: PinRecord, lead: PinOgImage[] = []): Metadata {
  const current = meta.openGraph ?? {};
  return {
    ...meta,
    openGraph: {
      ...current,
      type: "article",
      siteName: siteConfig.name,
      url: pin.pagePath,
      title: pin.pageTitle,
      description: pin.description,
      publishedTime: pin.publishedTime,
      ...(pin.modifiedTime ? { modifiedTime: pin.modifiedTime } : {}),
      images: [...lead, pinOgImage(pin)],
    },
  };
}

/**
 * The file openGraphImage would serve, when it is actually on disk.
 * Width 0 means the file is missing, so the pin stays a text card.
 */
export function ogPhoto(source: { image: string; imageAlt: string } | undefined): PinPhoto | undefined {
  if (!source?.image) return undefined;
  const served = storyFeedImage(source.image);
  if (served.width <= 0 || served.height <= 0) return undefined;
  return { path: served.path, alt: source.imageAlt };
}

function record(
  type: PinType,
  slug: string,
  fields: Omit<PinRecord, "type" | "slug" | "imagePath">,
): PinRecord {
  return {
    type,
    slug,
    imagePath: pinImagePath(type, slug),
    ...fields,
  };
}

function storyFields(story: Story, type: "kids" | "story"): Omit<PinRecord, "type" | "slug" | "imagePath"> {
  const category = getCategory(story.category)?.label;
  const subtitle = type === "kids" ? "Good news for kids · Ages 6-12" : category ? `${category} · Verified good news` : "Verified good news";
  const credit = `Original reporting by ${story.sourceName}.`;
  const saveText = story.dek.includes(story.sourceName) ? story.dek : `${story.dek} ${credit}`;
  return {
    pagePath: `/story/${story.slug}`,
    imageTitle: story.title,
    subtitle,
    pageTitle: story.title,
    description: story.dek,
    saveText,
    publishedTime: storyPublishedIso(story),
    modifiedTime: storyModifiedIso(story),
    photo: ogPhoto(story),
  };
}

export function storyPin(story: Story): PinRecord {
  return record("story", story.slug, storyFields(story, "story"));
}

export function kidStoryPin(slug: string): PinRecord | undefined {
  const story = getKidStories().find((item) => item.slug === slug);
  if (!story) return undefined;
  return record("kids", story.slug, storyFields(story, "kids"));
}

export function classroomPinByStart(start: string): PinRecord | undefined {
  const pack = packByStart(start);
  if (!pack) return undefined;
  return record("classroom", pack.start, {
    pagePath: pack.path,
    imageTitle: "Good news for kids this week",
    subtitle: `Free printable · ${pack.rangeLabel}`,
    pageTitle: pack.title,
    description: pack.description,
    saveText: pack.description,
    publishedTime: publishedIso(pack.latest),
    photo: ogPhoto(pack),
  });
}

function printable(slug: string, fields: Omit<PinRecord, "type" | "slug" | "imagePath">): PinRecord {
  return record("printable", slug, fields);
}

export function bingoPin(): PinRecord {
  return printable("kindness-bingo", {
    pagePath: BINGO_PATH,
    imageTitle: "Kindness Bingo",
    subtitle: "Free printable · For families",
    pageTitle: BINGO_TITLE,
    description: BINGO_DESCRIPTION,
    saveText: BINGO_DESCRIPTION,
    publishedTime: publishedIso(SITE_LAUNCH),
  });
}

export function kidsPrintPin(): PinRecord | undefined {
  const story = storyOfTheDay(getPublishedStories());
  if (!story?.kidSummary) return undefined;
  const pageTitle = `Story of the Day: ${story.shortTitle ?? story.title}`;
  const description = clipMetaDescription(story.kidSummary);
  return printable("kids-print", {
    pagePath: "/kids/print",
    imageTitle: story.shortTitle ?? story.title,
    subtitle: "Free printable · Ages 6-12",
    pageTitle,
    description,
    saveText: `${pageTitle}. ${description} Original reporting by ${story.sourceName}.`,
    publishedTime: storyPublishedIso(story),
    modifiedTime: storyModifiedIso(story),
    photo: ogPhoto(story),
  });
}

export function tableTalkPin(): PinRecord {
  const deck = tableTalkDeck();
  const description = tableTalkDescription(deck.year, deck.cards.length);
  return printable("table-talk", {
    pagePath: TABLE_TALK_PATH,
    imageTitle: "Good News Table Talk",
    subtitle: "Free printable · For families",
    pageTitle: TABLE_TALK_TITLE,
    description,
    saveText: description,
    publishedTime: publishedIso(thanksgivingIso(deck.year)),
  });
}

export function wordSearchPinByStart(start: string): PinRecord | undefined {
  const puzzle = wordSearchByStart(start);
  if (!puzzle) return undefined;
  return printable(`word-search-${puzzle.start}`, {
    pagePath: puzzle.path,
    imageTitle: "Weekly word search",
    subtitle: `Free printable · ${puzzle.rangeLabel}`,
    pageTitle: puzzle.title,
    description: puzzle.description,
    saveText: puzzle.description,
    publishedTime: publishedIso(puzzle.latest),
    photo: ogPhoto(puzzle),
  });
}

export function homeschoolPinByStart(start: string): PinRecord | undefined {
  const pack = homeschoolByStart(start);
  if (!pack) return undefined;
  return printable(`homeschool-${pack.start}`, {
    pagePath: pack.path,
    imageTitle: "Good news for homeschool",
    subtitle: `Free printable · ${pack.rangeLabel}`,
    pageTitle: pack.title,
    description: pack.description,
    saveText: pack.description,
    publishedTime: publishedIso(pack.latest),
    photo: ogPhoto(pack),
  });
}

export function breakPinBySlug(slug: string): PinRecord | undefined {
  const edition = BREAK_EDITIONS.find((item) => item.slug === slug);
  if (!edition) return undefined;
  return printable(`break-${edition.slug}`, {
    pagePath: breakEditionPath(edition.slug),
    imageTitle: edition.heading,
    subtitle: "Free printable · Holiday kindness",
    pageTitle: edition.seoTitle,
    description: edition.description,
    saveText: edition.description,
    publishedTime: publishedIso(edition.start),
  });
}

function printablePin(slug: string): PinRecord | undefined {
  if (slug === "kindness-bingo") return bingoPin();
  if (slug === "kids-print") return kidsPrintPin();
  if (slug === "table-talk") return tableTalkPin();
  if (slug.startsWith("word-search-")) return wordSearchPinByStart(slug.slice("word-search-".length));
  if (slug.startsWith("homeschool-")) return homeschoolPinByStart(slug.slice("homeschool-".length));
  if (slug.startsWith("break-")) return breakPinBySlug(slug.slice("break-".length));
  return undefined;
}

export function explainerPinBySlug(slug: string): PinRecord | undefined {
  const explainer = getExplainer(slug);
  if (!explainer) return undefined;
  return record("explainer", explainer.slug, {
    pagePath: explainerPath(explainer.slug),
    imageTitle: explainer.title,
    subtitle: "Good news explained",
    pageTitle: explainer.title,
    description: explainer.dek,
    saveText: explainer.dek,
    publishedTime: publishedIso(explainer.date),
    modifiedTime: publishedIso(explainer.updated ?? explainer.date),
  });
}

export function resolvePin(type: string, slug: string): PinRecord | undefined {
  if (!isPinType(type) || !SLUG.test(slug) || slug.length > 120) return undefined;
  if (type === "classroom") return classroomPinByStart(slug);
  if (type === "printable") return printablePin(slug);
  if (type === "explainer") return explainerPinBySlug(slug);
  if (type === "kids") return kidStoryPin(slug);
  const story = getStory(slug);
  return story ? storyPin(story) : undefined;
}

export function pinCacheControl(pin: Pick<PinRecord, "type" | "slug">): string {
  if (pin.type === "printable" && pin.slug === "kids-print") {
    return "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";
  }
  return "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";
}
