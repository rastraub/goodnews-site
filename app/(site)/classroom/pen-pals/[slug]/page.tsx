import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { formatStoryDate } from "@/lib/format";
import { placeLabel } from "@/lib/present";
import {
  PEN_PALS_PATH,
  PEN_PALS_TEMPLATE_PATH,
  penPalReadyStories,
  penPalSheetPath,
  penPalStory,
} from "@/lib/pen-pals";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import { pageAlternates } from "@/lib/seo";
import { siteConfig } from "@/site.config";
import { PenPalLetter } from "../letter";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

function clipDescription(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const space = slice.lastIndexOf(" ");
  return (space > 80 ? slice.slice(0, space) : slice).replace(/[,:;.\s]+$/, "");
}

export function generateStaticParams() {
  return penPalReadyStories().map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = penPalStory(slug);
  if (!story) return { robots: { index: false, follow: false } };
  const title = `Pen pal letter: ${story.shortTitle ?? story.title}`;
  const description = clipDescription(
    story.kidSummary ?? "A printable letter about a classroom story. For a teacher to use with a class.",
  );
  return {
    title,
    description,
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    alternates: pageAlternates(penPalSheetPath(story.slug)),
    // A letter sheet is a headline, a summary, and blank lines. It stays out of the index.
    robots: { index: false, follow: true },
  };
}

export default async function PenPalSheetPage({ params }: Props) {
  const { slug } = await params;
  const story = penPalStory(slug);
  if (!story?.kidSummary) notFound();
  const summary = story.kidSummary.replace(/\s+/g, " ").trim();
  const label = story.shortTitle ?? story.title;

  return (
    <div className="page-block">
      <div className="wrap page-hero no-print">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <span aria-hidden="true">/</span>
          <Link href={PEN_PALS_PATH}>Pen pals</Link>
          <span aria-hidden="true">/</span>
          <span>{label}</span>
        </p>
        <p className="kicker">For teachers</p>
        <h1>Print this letter</h1>
        <p className="lede">
          One sheet for the class. Read the summary aloud, then students write or draw. Mail the letters, or scan them and email them to the other teacher.
        </p>
        <p className="byline" style={{ marginTop: 14 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
      </div>
      <div className="wrap">
        <PenPalLetter
          headline={story.title}
          summary={summary}
          placeLine={`${placeLabel(story)} · ${formatStoryDate(story.date)}`}
          credit={`Source: ${story.sourceName}. ${siteConfig.domain}/story/${story.slug}`}
        />
        <div className="print-actions no-print">
          <PrintButton label="Print this letter" />
          <Link href={`/story/${story.slug}`}>Read the full story</Link>
          <Link href={PEN_PALS_PATH}>This month&apos;s stories</Link>
          <Link href={PEN_PALS_TEMPLATE_PATH}>Blank letter</Link>
        </div>
      </div>
    </div>
  );
}
