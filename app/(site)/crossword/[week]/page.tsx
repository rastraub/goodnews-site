import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { CrosswordPlayer } from "@/components/crossword-player";
import { CrosswordPrintSheet } from "@/components/crossword-print";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import {
  CROSSWORD_INDEX_PATH,
  crosswordByWeek,
  crosswordPath,
  crosswordsToPrerender,
  parseIsoWeekId,
} from "@/lib/crossword";
import { classroomJsonLd, listingMeta } from "@/lib/seo";
import { WORD_SEARCH_INDEX_PATH } from "@/lib/word-search";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ week: string }> };

export function generateStaticParams() {
  return crosswordsToPrerender().map((week) => ({ week: week.week }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { week } = await params;
  const puzzle = crosswordByWeek(week, crosswordsToPrerender());
  if (!puzzle) return {};
  return listingMeta({
    title: puzzle.title,
    description: puzzle.description,
    base: puzzle.path,
    page: 1,
    total: 1,
  });
}

export default async function CrosswordWeekPage({ params }: Props) {
  const { week: raw } = await params;
  const parsed = parseIsoWeekId(raw);
  if (!parsed) notFound();
  const weeks = crosswordsToPrerender();
  const index = weeks.findIndex((item) => item.week === parsed.week);
  if (index < 0) notFound();
  const puzzle = weeks[index];
  if (!puzzle) notFound();
  const previous = index > 0 ? weeks[index - 1] : undefined;
  const next = index < weeks.length - 1 ? weeks[index + 1] : undefined;

  return (
    <div className="page-block">
      <JsonLd
        data={classroomJsonLd({
          name: puzzle.title,
          description: puzzle.description,
          path: puzzle.path,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Crossword", path: CROSSWORD_INDEX_PATH },
            { name: puzzle.rangeLabel, path: puzzle.path },
          ],
          resources: [...puzzle.kid.entries, ...puzzle.adult.entries]
            .filter((entry, index, list) => list.findIndex((item) => item.storySlug === entry.storySlug) === index)
            .map((entry) => ({ name: entry.storyTitle, path: entry.storyPath })),
          learningResourceType: "activity",
          itemLearningResourceType: "worksheet",
          timeRequired: "PT20M",
          audienceRoles: ["teacher", "parent"],
        })}
      />
      <article className="wrap page-hero print-sheet xw-sheet">
        <p className="crumbs no-print">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CROSSWORD_INDEX_PATH}>Crossword</Link>
          <span aria-hidden="true">/</span>
          <span>{puzzle.rangeLabel}</span>
        </p>
        <p className="kicker no-print">{puzzle.inProgress ? "Crossword · So far" : "Crossword"}</p>
        <h1 className="no-print">{puzzle.heading}</h1>
        <p className="lede no-print">{puzzle.description}</p>
        <p className="byline no-print">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          {" · "}
          Week of {puzzle.rangeLabel}
          {" · "}
          {puzzle.week}
        </p>
        {puzzle.fallback ? (
          <p className="word-note no-print">
            This week did not have enough story words for a full grid, so the puzzle uses {puzzle.sourceWeek}.
          </p>
        ) : null}
        <p className="link-pills no-print">
          <Link href={crosswordPath(puzzle.week, "kid")}>Kid level</Link>
          <Link href={crosswordPath(puzzle.week, "adult")}>Adult level</Link>
          <Link href={WORD_SEARCH_INDEX_PATH}>Word search</Link>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <Link href="/kids">Stories for kids</Link>
        </p>
        <div className="pack-actions no-print">
          <PrintButton label="Print this puzzle" pdfLabel="Download PDF" />
          <p className="hint" id="pdf-hint">
            Download PDF opens the print dialog. Choose Save as PDF and US Letter. The answer key prints on the next
            page. Nothing is sent to a print service.
          </p>
        </div>
        <CrosswordPlayer path={puzzle.path} kid={puzzle.kid} adult={puzzle.adult} />
        <CrosswordPrintSheet puzzle={puzzle.kid} rangeLabel={puzzle.rangeLabel} />
        <CrosswordPrintSheet puzzle={puzzle.adult} rangeLabel={puzzle.rangeLabel} />
        <nav className="pager no-print" aria-label="Crosswords">
          {previous ? <Link href={previous.path}>Previous week</Link> : <span className="muted">Previous week</span>}
          <Link href={CROSSWORD_INDEX_PATH}>All puzzles</Link>
          {next ? <Link href={next.path}>Next week</Link> : <span className="muted">Next week</span>}
        </nav>
      </article>
    </div>
  );
}
