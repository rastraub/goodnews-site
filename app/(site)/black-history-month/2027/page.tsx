import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { JsonLd } from "@/components/json-ld";
import { StoryImage } from "@/components/story-image";
import { UsMap } from "@/components/us-map";
import { VerifiedBadge } from "@/components/verified-badge";
import {
  BLACK_HISTORY_MONTH_DESCRIPTION,
  BLACK_HISTORY_MONTH_PATH,
  BLACK_HISTORY_MONTH_TITLE,
  blackHistoryMonthComingSoon,
  blackHistoryMonthLede,
  getBlackHistoryMonthHub,
  type BlackHistoryPick,
} from "@/lib/black-history-month";
import { formatStoryDate } from "@/lib/format";
import { calendarObservancePath } from "@/lib/good-news-calendar";
import { placeLabel } from "@/lib/present";
import { listingJsonLd, pageAlternates, xHandle } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import { mountainDay } from "@/lib/weeks";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: BLACK_HISTORY_MONTH_TITLE,
  description: BLACK_HISTORY_MONTH_DESCRIPTION,
  authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  alternates: pageAlternates(BLACK_HISTORY_MONTH_PATH),
  openGraph: {
    title: BLACK_HISTORY_MONTH_TITLE,
    description: BLACK_HISTORY_MONTH_DESCRIPTION,
    url: BLACK_HISTORY_MONTH_PATH,
  },
  twitter: {
    card: "summary_large_image",
    site: xHandle(),
    title: BLACK_HISTORY_MONTH_TITLE,
    description: BLACK_HISTORY_MONTH_DESCRIPTION,
  },
};

function StoryCard({ pick, stateName, priority = false }: { pick: BlackHistoryPick; stateName: string; priority?: boolean }) {
  const story = pick.story;
  return (
    <article className="card">
      <Link href={`/story/${story.slug}`} className="ph">
        <StoryImage
          src={story.image}
          alt={story.imageAlt}
          sizes="(max-width: 700px) 100vw, 25vw"
          priority={priority}
          treatment={story.imageTreatment}
        />
        <span className="cat" style={{ color: "#24537F" }}>
          {stateName}
        </span>
      </Link>
      <div className="body">
        <div className="place">
          {placeLabel(story)}
          {pick.pinned ? " · Pinned" : ""}
        </div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        <p>{story.dek}</p>
        <VerifiedBadge source={story.sourceName} />
      </div>
      <div className="foot vet-foot">
        <a className="source-link" href={story.sourceUrl} target="_blank" rel="noopener noreferrer">
          Read it on {story.sourceName}
        </a>
        <Link href={`/story/${story.slug}`}>Read the story</Link>
      </div>
    </article>
  );
}

function sheetStory(story: Story, question: string) {
  return (
    <article key={story.slug} className="bhm-sheet-story">
      <h2>
        <Link href={`/story/${story.slug}`}>{story.shortTitle ?? story.title}</Link>
      </h2>
      <p className="teacher-note">
        {placeLabel(story)} · {formatStoryDate(story.date)}
      </p>
      <p>{story.dek}</p>
      <p>
        <b>Talk about it. </b>
        {question}
      </p>
      <p className="print-source">
        Source: <a href={story.sourceUrl}>{story.sourceName}</a>
        {" · "}
        <a href={`${siteConfig.url}/story/${story.slug}`}>Full story</a>
      </p>
    </article>
  );
}

export default function BlackHistoryMonthPage() {
  const page = getBlackHistoryMonthHub();
  const day = mountainDay();
  const comingSoon = blackHistoryMonthComingSoon(day, page.coveredCount);
  const lede = blackHistoryMonthLede(day, page.coveredCount);
  const calendarPath = calendarObservancePath("black-history-month");
  const listed: { slug: string; title: string }[] = [];
  const seen = new Set<string>();
  for (const group of page.stateGroups) {
    for (const pick of group.stories) {
      if (seen.has(pick.story.slug)) continue;
      seen.add(pick.story.slug);
      listed.push({ slug: pick.story.slug, title: pick.story.title });
    }
  }
  for (const pick of page.history) {
    if (seen.has(pick.story.slug)) continue;
    seen.add(pick.story.slug);
    listed.push({ slug: pick.story.slug, title: pick.story.title });
  }
  const placeWord = page.coveredCount === 1 ? "place has" : "places have";
  const coveredLabel = `${page.coveredCount} of ${page.coveredCount + page.gaps.length} ${placeWord} a story on this page, counting Washington, D.C. when one is filed there.`;

  return (
    <div className="page-block">
      <JsonLd
        data={listingJsonLd({
          name: BLACK_HISTORY_MONTH_TITLE,
          description: BLACK_HISTORY_MONTH_DESCRIPTION,
          path: BLACK_HISTORY_MONTH_PATH,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Black History Month 2027", path: BLACK_HISTORY_MONTH_PATH },
          ],
          stories: listed,
        })}
      />
      <div className="bhm-screen">
        <div className="wrap page-hero">
          <p className="crumbs">
            <Link href="/">Today</Link>
            <span aria-hidden="true">/</span>
            <span>Black History Month 2027</span>
          </p>
          <p className="kicker">{comingSoon ? "Coming February 1" : "Black History Month"}</p>
          <h1>Building Up Communities.</h1>
          <p className="lede">{lede}</p>
          <p className="lede" style={{ marginTop: 12 }}>
            {coveredLabel} At most two stories are shown for a state. The page does not fill a state by guessing.
          </p>
          <p className="byline" style={{ marginTop: 18 }}>
            By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          </p>
          <p className="link-pills">
            <a href="#states">By state</a>
            {page.history.length ? <a href="#history">History made here</a> : null}
            <a href="#classroom">For classrooms</a>
            <Link href="/kids">Kids section</Link>
            <Link href="/classroom">Good News Friday</Link>
            <Link href={calendarPath}>On the calendar</Link>
          </p>
        </div>

        <div className="wrap" id="states">
          <h2 className="side-title">Building Up Communities by state</h2>
          <p className="lede">
            Churches, classrooms, clinics, scholarships, businesses, and neighbors. Each card is a story already published on {siteConfig.name}, with its source on the card.
          </p>
          {page.stateGroups.length ? (
            <>
              <div className="vet-map-wrap">
                <UsMap
                  highlighted={page.stateGroups.map((group) => group.state.code)}
                  legend={[{ swatch: "#FFD36E", label: "Story on this page" }]}
                  labels={false}
                />
              </div>
              <div className="state-index">
                {page.stateGroups.map((group) => (
                  <a key={group.state.code} href={`#bhm-${group.state.slug}`} className="has">
                    <span>{group.state.name}</span>
                    <span className="count">{group.stories.length === 1 ? "1 story" : `${group.stories.length} stories`}</span>
                  </a>
                ))}
              </div>
              {page.stateGroups.map((group, groupIndex) => (
                <section key={group.state.code} id={`bhm-${group.state.slug}`}>
                  <h2 className="side-title">{group.state.name}</h2>
                  <div className="grid">
                    {group.stories.map((pick, index) => (
                      <StoryCard
                        key={pick.story.slug}
                        pick={pick}
                        stateName={group.state.name}
                        priority={groupIndex === 0 && index === 0}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </>
          ) : (
            <p className="lede">No state story clears the rule yet. The daily run can add one when a published report names the community in its own words.</p>
          )}

          {page.history.length ? (
            <section id="history">
              <h2 className="side-title">History made here</h2>
              <p className="lede">
                Landmarks, museums, preservation, and anniversaries tied to Black history, when the archive has them. The link goes to the {siteConfig.name} story, which credits the original report.
              </p>
              <ul className="cal-stories">
                {page.history.map((pick) => (
                  <li key={pick.story.slug}>
                    <Link href={`/story/${pick.story.slug}`}>{pick.story.title}</Link>
                    {pick.pinned ? <span>Pinned</span> : null}
                    <span>
                      {placeLabel(pick.story)} · {pick.story.sourceName}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section id="classroom">
            <h2 className="side-title">For classrooms</h2>
            <p className="teacher-note">
              For grades 3 to 8. An adult reads the story with the class. Each story below has one question already written for that story. Do not ask students for a name, age, school, or email address.
            </p>
            {page.kids.length ? (
              <>
                {page.kids.map((story) => (
                  <article key={story.slug} className="yir-class-story">
                    <h3>
                      <Link href={`/story/${story.slug}`}>{story.title}</Link>
                    </h3>
                    <p className="teacher-note">
                      {placeLabel(story)} · {formatStoryDate(story.date)}
                    </p>
                    {story.kidSummary ? <p className="read-aloud">{story.kidSummary}</p> : null}
                    {story.kidQuestions?.[0] ? (
                      <ol className="questions">
                        <li>{story.kidQuestions[0]}</li>
                      </ol>
                    ) : null}
                    <p className="print-source">
                      Source: <a href={story.sourceUrl}>{story.sourceName}</a>
                    </p>
                  </article>
                ))}
                <div className="print-actions no-print">
                  <PrintButton label="Print the classroom sheet" />
                  <Link href="/kids">All classroom stories</Link>
                  <Link href="/classroom">Good News Friday</Link>
                </div>
              </>
            ) : (
              <p className="lede">
                No story on this page clears the classroom filter yet. Teachers can still use the <Link href="/kids">kids section</Link>.
              </p>
            )}
          </section>
        </div>
      </div>

      {page.classroom.length ? (
        <div className="wrap print-sheet bhm-print" id="classroom-sheet">
          <p className="kicker">Grades 3 to 8 · Black History Month 2027</p>
          <h1>Building Up Communities</h1>
          <p className="teacher-note">
            One page for class. Read a story, then ask the question under it. The stories are from the {siteConfig.name} archive. Do not collect a student&apos;s name, age, school, or email address.
          </p>
          {page.classroom.map((item) => sheetStory(item.story, item.question))}
          <p className="print-source">
            {siteConfig.name} · {BLACK_HISTORY_MONTH_PATH} · February 1–28, 2027
          </p>
        </div>
      ) : null}
    </div>
  );
}
