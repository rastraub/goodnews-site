import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { formatLongDate } from "@/lib/format";
import { openGraphImage } from "@/lib/feed-image";
import { placeLabel } from "@/lib/present";
import { pageAlternates, webPageJsonLd } from "@/lib/seo";
import {
  COUNTDOWN_DESCRIPTION,
  COUNTDOWN_EDITIONS,
  COUNTDOWN_LANE_LABEL,
  COUNTDOWN_SECONDS,
  COUNTDOWN_TITLE,
  countdownEdition,
  countdownIndexable,
  countdownSeasonOver,
  countdownOneLiner,
  countdownPageUrl,
  countdownPath,
  countdownPrompt,
  countdownReadAloud,
  countdownRobots,
  countdownShareLinks,
  getClassroomCountdown,
  isCountdownEdition,
} from "@/lib/classroom-countdown";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import { siteConfig } from "@/site.config";
import { CountdownHandout } from "./handout";
import { CountdownPresenter, type CountdownCard } from "./presenter";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

type Params = { year: string };
type Query = { print?: string | string[] };

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").trim();
}

function schoolDaySentence(days: readonly string[], over: boolean): string {
  const labels = days.map((day) => formatLongDate(day));
  const list = labels.length <= 1 ? (labels[0] ?? "") : `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
  return over
    ? `This countdown was for the last school days before winter break, ${list}.`
    : `For the last school days before winter break, ${list}.`;
}

export function generateStaticParams() {
  return COUNTDOWN_EDITIONS.map((edition) => ({ year: String(edition.year) }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Query>;
}): Promise<Metadata> {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isCountdownEdition(year)) return { robots: { index: false, follow: false } };
  const query = await searchParams;
  const print = first(query.print) === "1";
  const countdown = getClassroomCountdown(year);
  const lead = countdown.stories.find((pick) => pick.rank === 1) ?? countdown.stories[0];
  const image = lead ? openGraphImage(lead.story) : undefined;
  const path = countdownPath(year);
  const robots = print ? { index: false as const, follow: true as const } : countdownRobots(year);
  return {
    title: COUNTDOWN_TITLE,
    description: COUNTDOWN_DESCRIPTION,
    alternates: pageAlternates(path),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    robots,
    openGraph: {
      url: path,
      title: COUNTDOWN_TITLE,
      description: COUNTDOWN_DESCRIPTION,
      ...(image
        ? {
            images: [
              {
                url: image.url,
                alt: image.alt,
                type: image.type,
                ...(image.width && image.height ? { width: image.width, height: image.height } : {}),
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: COUNTDOWN_TITLE,
      description: COUNTDOWN_DESCRIPTION,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}

export default async function ClassroomCountdownPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Query>;
}) {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isCountdownEdition(year)) notFound();
  const edition = countdownEdition(year);
  if (!edition) notFound();
  const query = await searchParams;
  const print = first(query.print) === "1";
  const countdown = getClassroomCountdown(year);
  const indexable = countdownIndexable(year);
  const links = countdownShareLinks();
  const cards: (CountdownCard & { oneLiner: string })[] = countdown.stories.map((pick) => {
    const prompt = countdownPrompt(pick.story);
    return {
      slug: pick.story.slug,
      rank: pick.rank,
      lane: COUNTDOWN_LANE_LABEL[pick.lane],
      title: pick.story.title,
      place: placeLabel(pick.story),
      readAloud: countdownReadAloud(pick.story),
      oneLiner: countdownOneLiner(pick.story),
      promptLabel: prompt.label,
      prompt: prompt.text,
      image: pick.story.image,
      imageAlt: pick.story.imageAlt,
      imageTreatment: pick.story.imageTreatment,
      imageCredit: pick.story.imageCredit,
      imageCreditUrl: pick.story.imageCreditUrl,
      sourceName: pick.story.sourceName,
      sourceUrl: pick.story.sourceUrl,
      href: `/story/${pick.story.slug}`,
    };
  });

  return (
    <div className={print ? "cd-print-page" : undefined}>
      <JsonLd
        data={webPageJsonLd({
          name: COUNTDOWN_TITLE,
          description: COUNTDOWN_DESCRIPTION,
          path: countdown.path,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Good News Friday", path: CLASSROOM_INDEX_PATH },
            { name: COUNTDOWN_TITLE, path: countdown.path },
          ],
        })}
      />
      {print ? null : (
        <CountdownPresenter
          model={{
            year,
            title: COUNTDOWN_TITLE,
            byline: siteConfig.editor.name,
            bylineHref: "/about#masthead",
            grade: "Kindergarten through grade 8.",
            timing:
              "Plan on 10 minutes for the 10 stories, about one minute each. The notes at the start and the share at the end sit outside that 10 minutes.",
            project:
              "Open this page on the classroom projector. The right arrow, a click on the slide, or Next moves forward. The left arrow moves back. The 60-second timer is optional and makes no sound. Nothing plays on its own.",
            sources: "Every story links to its original reporting. The headline opens the story page, and the source name opens the original report.",
            schoolDays: schoolDaySentence(edition.schoolDays, countdownSeasonOver(year)),
            preview: indexable
              ? undefined
              : countdownSeasonOver(year)
                ? "This classroom countdown is over. Search engines are asked to skip it."
                : `Preview. This page is readable now. Search engines are asked to skip it until ${formatLongDate(edition.publishOn)}.`,
            printHref: `${countdown.path}?print=1`,
            bingoHref: links.bingo,
            breakHref: links.breakPack,
            seconds: COUNTDOWN_SECONDS,
            stories: cards,
          }}
        />
      )}
      <CountdownHandout
        screen={print}
        year={year}
        title={COUNTDOWN_TITLE}
        byline={siteConfig.editor.name}
        pageUrl={countdownPageUrl(year)}
        subscribeUrl={links.subscribe}
        stories={cards}
      />
    </div>
  );
}
