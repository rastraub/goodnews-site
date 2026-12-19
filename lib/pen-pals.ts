/**
 * Good News Pen Pals. Two classes write letters about one classroom story.
 * Teachers find each other. This module does not store a name, a school, or a pairing.
 *
 * A story is eligible only when it already passes the kids list (`getKidStories`)
 * and the classroom pack check (`isClassroomReady`). Nothing here adds a new filter.
 */
import { isClassroomReady } from "./classroom-pack";
import { getKidStories } from "./kids";
import { getPublishedStories, type Story } from "./stories";
import { mountainDay, parseIsoDate } from "./weeks";

export const PEN_PALS_PATH = "/classroom/pen-pals";
export const PEN_PALS_TEMPLATE_PATH = "/classroom/pen-pals/template";
export const PEN_PALS_TITLE = "Good News Pen Pals";
export const PEN_PALS_DESCRIPTION =
  "A free printable letter so two classes can write about the same good-news story. Teachers find a partner class themselves. No student sign-up.";
export const PEN_PALS_TEMPLATE_TITLE = "Pen pal letter for any story";
export const PEN_PALS_TEMPLATE_DESCRIPTION =
  "A blank printable letter for any classroom story. Students draw or write to a class in another place. Teachers mail or scan the letters themselves.";

export const PEN_PAL_STORY_MIN = 3;
export const PEN_PAL_STORY_MAX = 6;

export const PEN_PAL_PROMPTS = [
  "What part of this story made you smile?",
  "Is there someone like this where you live?",
  "What good thing could our class do together?",
] as const;

export const PEN_PAL_GRADES_NOTE = "Grades K–2: draw a picture. Grades 3–8: write a short paragraph.";

export function penPalSheetPath(slug: string): string {
  return `${PEN_PALS_PATH}/${slug}`;
}

/** Published classroom stories, using the kids list and the classroom-pack check. */
export function penPalReadyStories(stories = getPublishedStories()): Story[] {
  return getKidStories(stories).filter((story) => isClassroomReady(story));
}

export function penPalStory(slug: string, stories = getPublishedStories()): Story | undefined {
  return penPalReadyStories(stories).find((story) => story.slug === slug);
}

export function penPalMonthKey(day: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day.slice(0, 7) : "";
}

/** "December 2026" for a calendar day or a YYYY-MM key. */
export function penPalMonthLabel(day: string): string {
  const iso = /^\d{4}-\d{2}$/.test(day) ? `${day}-01` : day;
  const parts = parseIsoDate(iso);
  if (!parts) return "This month";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(parts.y, parts.m - 1, 1)));
}

export type PenPalShare = {
  month: string;
  monthLabel: string;
  stories: Story[];
  filledFromEarlier: boolean;
};

function byNewest(a: Story, b: Story): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

/**
 * Three to six kid-safe stories for the current month, newest first.
 * A month with fewer than three borrows the next newest classroom stories
 * so the page is never an empty list when the archive has stories.
 */
export function sharedPenPalStories(stories = penPalReadyStories(), today = mountainDay()): PenPalShare {
  const month = penPalMonthKey(today);
  const ready = stories.filter((story) => story.date <= today).sort(byNewest);
  const current = ready.filter((story) => penPalMonthKey(story.date) === month);
  const picked = current.length >= PEN_PAL_STORY_MIN ? current.slice(0, PEN_PAL_STORY_MAX) : [...current];
  if (picked.length < PEN_PAL_STORY_MIN) {
    for (const story of ready) {
      if (picked.length >= PEN_PAL_STORY_MIN) break;
      if (picked.some((item) => item.slug === story.slug)) continue;
      picked.push(story);
    }
  }
  return {
    month,
    monthLabel: penPalMonthLabel(month || today),
    stories: picked,
    filledFromEarlier: picked.some((story) => penPalMonthKey(story.date) !== month),
  };
}
