import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import {
  CROSSWORD_INDEX_DESCRIPTION,
  CROSSWORD_INDEX_PATH,
  CROSSWORD_INDEX_TITLE,
  crosswordPath,
  crosswordsToPrerender,
  latestCrossword,
} from "@/lib/crossword";
import { HOMESCHOOL_INDEX_PATH } from "@/lib/homeschool";
import { classroomJsonLd, listingMeta } from "@/lib/seo";
import { formatLongDate, launchWeekStart } from "@/lib/weeks";
import { WORD_SEARCH_INDEX_PATH } from "@/lib/word-search";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  return listingMeta({
    title: CROSSWORD_INDEX_TITLE,
    description: CROSSWORD_INDEX_DESCRIPTION,
    base: CROSSWORD_INDEX_PATH,
    page: 1,
    total: 1,
  });
}

export default function CrosswordIndexPage() {
  const weeks = crosswordsToPrerender();
  const current = latestCrossword(weeks);
  const newestFirst = weeks.slice().reverse();
  const launch = launchWeekStart();

  return (
    <div className="page-block">
      <JsonLd
        data={classroomJsonLd({
          name: CROSSWORD_INDEX_TITLE,
          description: CROSSWORD_INDEX_DESCRIPTION,
          path: CROSSWORD_INDEX_PATH,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Crossword", path: CROSSWORD_INDEX_PATH },
          ],
          resources: newestFirst.map((week) => ({ name: week.title, path: week.path })),
          learningResourceType: "collection of activities",
          audienceRoles: ["teacher", "parent"],
        })}
      />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>Crossword</span>
        </p>
        <p className="kicker">Weekly puzzle</p>
        <h1>Good News Crossword.</h1>
        <p className="lede">
          A small crossword built from that week&apos;s published stories, Monday through Sunday in Mountain Time. Weeks
          start on Monday, the same weeks as the <Link href="/week">roundup</Link>, and each archive page uses the ISO
          week, such as 2027-w01. Every answer is a word already written in a story title or summary.
          {current ? ` This week is ${current.rangeLabel}.` : ` The first puzzle starts the week of ${formatLongDate(launch)}.`}
        </p>
        <p className="byline" style={{ marginTop: 14 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        {current ? (
          <p className="link-pills">
            <Link href={crosswordPath(current.week, "kid")}>Kid crossword</Link>
            <Link href={crosswordPath(current.week, "adult")}>Adult crossword</Link>
            <Link href={current.path}>This week&apos;s puzzle</Link>
            <Link href={WORD_SEARCH_INDEX_PATH}>Word search</Link>
            <Link href={HOMESCHOOL_INDEX_PATH}>Homeschool packs</Link>
            <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
            <Link href="/kids">Stories for kids</Link>
          </p>
        ) : (
          <p className="link-pills">
            <Link href="/quiz">Good News Quiz</Link>
            <Link href="/kids">Stories for kids</Link>
          </p>
        )}
      </div>
      <div className="wrap" style={{ paddingTop: 28 }}>
        {newestFirst.length ? (
          <div className="week-index">
            {newestFirst.map((week) => (
              <Link key={week.week} href={week.path} className="week-row xw-row">
                <span>
                  <span className="kicker">{week.inProgress ? "So far" : week.fallback ? "Previous week" : "Crossword"}</span>
                  <h2>{week.rangeLabel}</h2>
                  <p>
                    {week.week} · kid {week.kid.entries.length} words · adult {week.adult.entries.length} words
                    {week.fallback ? ` · grids from ${week.sourceWeek}` : ""}
                  </p>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>The first crossword is not up yet.</h2>
            <p style={{ margin: "8px 0 0", color: "var(--ink2)" }}>
              A week appears here once its stories can fill a kid grid and an adult grid. Words are taken from titles and
              summaries. None are invented to fill a square.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
