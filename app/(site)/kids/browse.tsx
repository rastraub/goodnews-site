import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BreakPromo } from "@/components/break-promo";
import { EmailSignup } from "@/components/email-signup";
import { KindnessLinks } from "@/components/kindness-links";
import { JsonLd } from "@/components/json-ld";
import { ListenControls } from "@/components/listen-controls";
import { StoryGrid } from "@/components/story-grid";
import { countdownLinked, COUNTDOWN_INDEX_PATH } from "@/lib/classroom-countdown";
import { getKidStories, kidPlaces } from "@/lib/kids";
import { kidListSegments } from "@/lib/listen-text";
import { latestQuiz } from "@/lib/quiz";
import { pageCount, pageSlice } from "@/lib/paging";
import { openGraphImage } from "@/lib/feed-image";
import { listingJsonLd, listingMeta } from "@/lib/seo";
import { AMBASSADORS_PATH } from "@/lib/ambassador-tip";
import { COACHES_INDEX_PATH } from "@/lib/coaches-pack";

import { FAITH_INDEX_PATH } from "@/lib/faith";

import { HOMESCHOOL_INDEX_PATH } from "@/lib/homeschool";
import { WORD_SEARCH_INDEX_PATH } from "@/lib/word-search";

import { ADVENT_PATH } from "@/lib/advent";
import { CALENDAR_PATH } from "@/lib/calendar-path";
import { BEDTIME_PATH } from "@/lib/bedtime";
import { LARGE_PRINT_PATH } from "@/lib/large-print";
import { GOOD_NEWS_MAP_PATH } from "@/lib/map-path";

const TITLE = "Good news for kids";
const DESCRIPTION =
  "Classroom stories for teachers: a short summary and a few discussion questions. Written for an adult to read with a class.";

export function kidsPageMetadata(page: number): Metadata {
  const stories = getKidStories();
  if (page > pageCount(stories.length)) return {};
  const image = stories[0];
  return listingMeta({
    title: TITLE,
    description: DESCRIPTION,
    base: "/kids",
    page,
    total: stories.length,
    feedPath: "/kids/rss.xml",
    image: image ? openGraphImage(image) : undefined,
  });
}

export function KidsBrowse({ page }: { page: number }) {
  const stories = getKidStories();
  if (page > pageCount(stories.length)) notFound();
  const places = kidPlaces(stories);
  const path = page <= 1 ? "/kids" : `/kids/page/${page}`;
  const listed = pageSlice(stories, page);
  const pages = pageCount(stories.length);
  const quiz = latestQuiz();

  return (
    <div className="page-block">
      <JsonLd
        data={listingJsonLd({
          name: TITLE,
          description: DESCRIPTION,
          path,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "For classrooms", path: "/kids" },
          ],
          stories: pageSlice(stories, page),
        })}
      />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>For classrooms</span>
        </p>
        <p className="kicker">For teachers</p>
        <h1>Good news for kids.</h1>
        <p className="lede">
          {stories.length
            ? `${stories.length} verified ${stories.length === 1 ? "story" : "stories"} a teacher can read with a class. Each one has a short summary and discussion questions. This page is for adults.`
            : "Classroom stories will show up here when a report is a good fit to read aloud. This page is for teachers and other adults."}
        </p>
        <p className="link-pills">
          <Link href="/kids/print">Print the story of the day</Link>
          <Link href={BEDTIME_PATH}>Tonight&apos;s Good News</Link>
          <Link href={LARGE_PRINT_PATH}>Large-print edition</Link>
          <Link href="/classroom">Good News Friday packs</Link>
          {countdownLinked() ? <Link href={COUNTDOWN_INDEX_PATH}>Winter break countdown</Link> : null}
          <Link href="/teens">Good News for Teens</Link>

          <Link href={COACHES_INDEX_PATH}>For coaches</Link>

          <Link href={FAITH_INDEX_PATH}>Faith community bulletins</Link>

          <Link href={HOMESCHOOL_INDEX_PATH}>Homeschool packs</Link>
          <Link href={WORD_SEARCH_INDEX_PATH}>Word search</Link>
          <Link href={AMBASSADORS_PATH}>Kindness Ambassadors</Link>
          <Link href={GOOD_NEWS_MAP_PATH}>Good News Map</Link>
          {quiz ? (
            <Link href={quiz.kidQuestions.length ? `${quiz.path}?kids=1` : quiz.path}>This week&apos;s quiz</Link>
          ) : null}
          <Link href="/on-this-day/today">Good news on this day</Link>
          <Link href={CALENDAR_PATH}>Good News Calendar</Link>
          <Link href={ADVENT_PATH}>Advent of Good News</Link>
          <Link href="/morning-announcements">Morning announcements</Link>
          <a href="#teachers">Teacher email</a>
        </p>
        {listed.length ? (
          <ListenControls
            label="Read all aloud"
            groupLabel={pages > 1 ? `Read the classroom summaries on this page, ${listed.length} stories` : "Read all classroom summaries aloud"}
            segments={kidListSegments(listed)}
          />
        ) : null}
        <BreakPromo />
        <KindnessLinks />
        {places.length ? (
          <div className="chips">
            {places.map((place) => (
              <Link key={place.path} href={place.path} className="chip">
                {place.name}
                <b>{place.count}</b>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
      <div className="wrap" style={{ paddingTop: 28 }}>
        {stories.length ? (
          <StoryGrid stories={stories} page={page} base="/kids" listen />
        ) : (
          <div className="empty">
            <h2>No classroom story yet.</h2>
            <p style={{ margin: "8px 0 0", color: "var(--ink2)" }}>
              The morning edition adds a kid-friendly story when one is appropriate. Nothing here is written for a child to sign up.
            </p>
          </div>
        )}
      </div>
      <section className="page-block no-print" id="teachers" style={{ paddingBottom: 0 }}>
        <div className="wrap prose-page">
          <h2>Teacher email</h2>
          <p>
            This list is for adults and educators. It sends a classroom story to your own email. Do not enter a student&apos;s address. We do not ask for a child&apos;s name, age, or school.
          </p>
          <EmailSignup variant="inline" interest="teachers" id="teacher-email" />
        </div>
      </section>
    </div>
  );
}
