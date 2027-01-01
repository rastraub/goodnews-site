import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ReadersChoiceBallot } from "@/components/readers-choice-ballot";
import { readersChoiceStandings } from "@/lib/readers-choice-data";
import {
  READERS_CHOICE_BADGE,
  READERS_CHOICE_CLOSED,
  READERS_CHOICE_PATH,
  READERS_CHOICE_SHARE_TEXT,
  READERS_CHOICE_THANKS,
  READERS_CHOICE_YEAR,
  readersChoiceChosenLine,
  readersChoiceDay,
  readersChoicePreviewDay,
  readersChoicePublicPhase,
  readersChoiceShareLinks,
  readersChoiceShareUrl,
} from "@/lib/readers-choice";
import { listingJsonLd, pageAlternates } from "@/lib/seo";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

const TITLE = READERS_CHOICE_BADGE;
const DESCRIPTION =
  "Ten finalists from the 2026 archive. One vote per browser, December 15 through December 29, Mountain Time. The winner is announced December 31.";

type Query = { asOf?: string | string[] };

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").trim();
}

async function clock(searchParams?: Promise<Query>) {
  const query = searchParams ? await searchParams : {};
  const now = new Date();
  const requested = first(query.asOf);
  const day = readersChoiceDay(now, requested);
  return {
    day,
    phase: readersChoicePublicPhase(day),
    previewDay: readersChoicePreviewDay(now, requested),
  };
}

export async function generateMetadata({ searchParams }: { searchParams?: Promise<Query> }): Promise<Metadata> {
  const { phase } = await clock(searchParams);
  const hidden = phase === "hidden";
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: pageAlternates(READERS_CHOICE_PATH),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    robots: hidden
      ? { index: false, follow: false }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: { url: READERS_CHOICE_PATH, title: TITLE, description: DESCRIPTION },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
  };
}

export default async function ReadersChoicePage({ searchParams }: { searchParams: Promise<Query> }) {
  const { day, phase, previewDay } = await clock(searchParams);
  if (phase === "hidden") notFound();
  const standings = readersChoiceStandings(day);
  const shareUrl = readersChoiceShareUrl();
  const links = readersChoiceShareLinks(shareUrl, READERS_CHOICE_SHARE_TEXT);
  const lede =
    phase === "results"
      ? "The winner and the runners-up. Totals stayed hidden while the vote was open."
      : DESCRIPTION;

  return (
    <div className="page-block">
      <JsonLd
        data={listingJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          path: READERS_CHOICE_PATH,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Readers' Choice", path: READERS_CHOICE_PATH },
          ],
          stories: standings.finalists.map((item) => ({ slug: item.slug, title: item.title })),
        })}
      />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>Readers&apos; Choice</span>
        </p>
        <p className="kicker">Reader vote</p>
        <h1>{TITLE}</h1>
        <p className="lede">{lede}</p>
        {phase === "closed" ? <p className="lede">{READERS_CHOICE_CLOSED}</p> : null}
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="lede">Mountain Time. One vote per browser. No name and no email.</p>
        {previewDay ? (
          <p className="yir-note">
            Preview date {day}. This override is ignored in production.
          </p>
        ) : null}
      </div>
      <div className="wrap gn-wrap">
        <ReadersChoiceBallot
          year={READERS_CHOICE_YEAR}
          phase={phase}
          votesEnabled={standings.votesEnabled}
          previewDay={previewDay}
          finalists={standings.finalists}
          initialRanking={standings.ranking}
          thanks={READERS_CHOICE_THANKS}
          chosenBy={readersChoiceChosenLine(siteConfig.name)}
          links={links}
        />
      </div>
    </div>
  );
}
