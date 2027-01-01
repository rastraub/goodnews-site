import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PrintSectionButton } from "@/components/print-section-button";
import { ShareLines } from "@/components/share-lines";
import { StarterBox } from "@/components/starter-box";
import { StoryImage } from "@/components/story-image";
import { UsMap } from "@/components/us-map";
import { VerifiedBadge } from "@/components/verified-badge";
import { calendarObservancePath } from "@/lib/good-news-calendar";
import { formatLongDate, formatStoryDate } from "@/lib/format";
import {
  RAK_CALENDAR_SLUG,
  RAK_DAY_URL,
  RAK_EDITIONS,
  RAK_FOUNDATION_HOME,
  RAK_WEEK_CALENDAR_SLUG,
  RAK_WEEK_URL,
  getRakDayHub,
  isRakEdition,
  rakCrossFileNote,
  rakDayDateLabel,
  rakDayDescription,
  rakDayJsonLd,
  rakDayPath,
  rakDayTitle,
  rakEdition,
  rakShareLine,
} from "@/lib/rak-day";
import { pageAlternates, xHandle } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { year: string };

export function generateStaticParams() {
  return RAK_EDITIONS.map((edition) => ({ year: String(edition.year) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year: raw } = await params;
  const year = Number(raw);
  const edition = rakEdition(year);
  if (!edition) return { robots: { index: false, follow: false } };
  const title = rakDayTitle(year);
  const description = rakDayDescription(edition);
  const path = rakDayPath(year);
  return {
    title,
    description,
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    alternates: pageAlternates(path),
    openGraph: {
      title,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      site: xHandle(),
      title,
      description,
    },
  };
}

function HubCard({
  story,
  kicker,
  place,
  pinned,
  note,
  priority = false,
  id,
  questions,
}: {
  story: Story;
  kicker: string;
  place: string;
  pinned: boolean;
  note?: string;
  priority?: boolean;
  id?: string;
  questions?: string[];
}) {
  return (
    <article className="card" id={id}>
      <Link href={`/story/${story.slug}`} className="ph">
        <StoryImage
          src={story.image}
          alt={story.imageAlt}
          sizes="(max-width: 700px) 100vw, 25vw"
          priority={priority}
          treatment={story.imageTreatment}
        />
        <span className="cat" style={{ color: "#24537F" }}>
          {kicker}
        </span>
      </Link>
      <div className="body">
        <div className="place">
          {place}
          {pinned ? " · Pinned" : ""}
        </div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        <p>{story.dek}</p>
        {note ? <p>{note}</p> : null}
        {questions?.length ? (
          <div className="gn-kid">
            <span>Discussion questions</span>
            <ol>
              {questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </div>
        ) : null}
        <VerifiedBadge source={story.sourceName} />
        <StarterBox story={story} />
      </div>
      <div className="foot vet-foot">
        <a className="source-link" href={story.sourceUrl} target="_blank" rel="noopener noreferrer">
          Read it on {story.sourceName}
        </a>
      </div>
    </article>
  );
}

export default async function RakDayPage({ params }: { params: Promise<Params> }) {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isRakEdition(year)) notFound();
  const edition = rakEdition(year);
  if (!edition) notFound();
  const page = getRakDayHub(year);
  const calendarPath = calendarObservancePath(RAK_CALENDAR_SLUG);
  const weekPath = calendarObservancePath(RAK_WEEK_CALENDAR_SLUG);
  const dateLabel = rakDayDateLabel(edition.date);
  const weekLabel = `${formatLongDate(edition.weekStart)} through ${formatLongDate(edition.weekEnd)}`;
  const coveredLabel =
    page.gaps.length === 0
      ? "Every state and Washington, D.C. has an everyday kindness story on this page."
      : `${page.covered.length} of ${page.slots.length} places have an everyday kindness story, counting Washington, D.C.`;
  const firstImage = page.slots.findIndex((slot) => slot.story);
  const share = rakShareLine(year);

  return (
    <div className="page-block">
      <JsonLd data={rakDayJsonLd(page)} />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>Random Acts of Kindness Day</span>
        </p>
        <p className="kicker">{dateLabel}</p>
        <h1>{rakDayTitle(year)}</h1>
        <p className="lede">
          {dateLabel} is Random Acts of Kindness Day. The Random Acts of Kindness Foundation&apos;s public site lists
          Random Acts of Kindness Week as {weekLabel}, with the day itself on {formatLongDate(edition.date)}.{" "}
          {siteConfig.name} is not affiliated with the foundation. The link below is a resource, not a partnership.
        </p>
        <p className="lede">
          50 States of Kindness uses stories already in the archive. Each one is an everyday kindness: a kid, a neighbor,
          a classmate, or a stranger did something small. The list prefers acts a family or a class could copy for free,
          without going to a stranger&apos;s home. Each card links to the story on this site and credits the outlet that
          reported it. {coveredLabel}
        </p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="link-pills">
          <a href="#states">50 States of Kindness</a>
          <a href="#challenge">7-day challenge</a>
          <a href="#checklist">Printable checklist</a>
          <a href="#classrooms">For classrooms</a>
          <a href="#share">Share</a>
          <Link href={calendarPath}>On the calendar</Link>
          <Link href="/kids">Kids section</Link>
        </p>
      </div>

      <div className="wrap" id="states">
        <h2 className="side-title">50 States of Kindness</h2>
        <p className="lede">{coveredLabel}</p>
        {page.gaps.length ? (
          <p>
            No everyday kindness story yet:{" "}
            {page.gaps.map((slot, index) => (
              <span key={slot.state.code}>
                {index > 0 ? ", " : null}
                <a href={`#rak-${slot.state.slug}`}>{slot.state.name}</a>
              </span>
            ))}
            .
          </p>
        ) : null}
        <div className="vet-map-wrap">
          <UsMap
            highlighted={page.covered.map((slot) => slot.state.code)}
            legend={[{ swatch: "#FFD36E", label: "Story on this page" }]}
            labels={false}
          />
        </div>
        <div className="state-index">
          {page.slots.map((slot) => (
            <a key={slot.state.code} href={`#rak-${slot.state.slug}`} className={slot.story ? "has" : undefined}>
              <span>{slot.state.name}</span>
              {slot.story ? <span className="count">Story</span> : <span className="open">Open</span>}
            </a>
          ))}
        </div>
        <div className="grid">
          {page.slots.map((slot, index) => {
            const story = slot.story;
            if (!story) {
              return (
                <article key={slot.state.code} id={`rak-${slot.state.slug}`} className="card vet-gap">
                  <div className="body">
                    <div className="place">
                      <Link href={`/state/${slot.state.slug}`}>{slot.state.name}</Link>
                    </div>
                    <h3>Still open: {slot.state.name}</h3>
                    <p>
                      This spot is waiting for a story about a kid, a neighbor, or a stranger who did something kind in{" "}
                      {slot.state.name}. Send one in and the newsroom will check it.
                    </p>
                    <Link className="btn btn-ink" href="/submit">
                      Submit a story
                    </Link>
                  </div>
                </article>
              );
            }
            return (
              <HubCard
                key={slot.state.code}
                id={`rak-${slot.state.slug}`}
                story={story}
                kicker={slot.state.name}
                place={`${slot.state.name} · ${formatStoryDate(story.date)}`}
                pinned={slot.pinned}
                note={rakCrossFileNote(slot.state.code, story)}
                priority={index === firstImage}
              />
            );
          })}
        </div>
      </div>

      <div className="wrap" id="challenge">
        <h2 className="side-title">7-Day Kindness Challenge</h2>
        <p className="lede">
          One small, free, safe act for each day of Random Acts of Kindness Week, {weekLabel}. The prompt is ours. The
          link is the archive story that suggested it. Read that story for what was reported. Do not treat the prompt as
          a new fact about the people in the story.
        </p>
        <div className="help-list">
          {page.days.map((day) => (
            <div key={day.date}>
              <p>
                <strong>
                  {day.weekday}, {formatLongDate(day.date)}. {day.title}.
                </strong>{" "}
                {day.action}
              </p>
              {day.story ? (
                <p>
                  <Link href={`/story/${day.story.slug}`}>Inspired by: {day.story.title}</Link>
                  {" · "}
                  <a href={day.story.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {day.story.sourceName}
                  </a>
                </p>
              ) : null}
            </div>
          ))}
        </div>

        <section className="kindness-checklist" id="checklist">
          <p className="kicker">Printable · one page</p>
          <h2>7-Day Kindness Challenge</h2>
          <p className="teacher-note">
            For a family or a class. Check the boxes on paper. Nothing on this sheet is sent to {siteConfig.name} or to
            anyone else.
          </p>
          <p>
            <strong>Week.</strong> {weekLabel}. Random Acts of Kindness Day is {dateLabel}.
          </p>
          <ul className="plan-choices">
            {page.days.map((day) => (
              <li key={day.date}>
                <span className="plan-box" aria-hidden="true" />
                <strong>
                  {day.weekday}, {formatLongDate(day.date)}. {day.title}.
                </strong>{" "}
                {day.action}
              </li>
            ))}
          </ul>
          <p className="teacher-note">
            Children stay with a grown-up they know. Stay off roads. Do not go to a stranger&apos;s home. Do not collect
            money. Do not write a full name, age, school, address, or email.
          </p>
          <p className="print-only">
            {siteConfig.name} · Random Acts of Kindness Day · {dateLabel}. This sheet is not a publication of the Random
            Acts of Kindness Foundation.
          </p>
          <div className="print-actions">
            <PrintSectionButton bodyClass="print-kindness-checklist" label="Print the 7-day checklist" />
          </div>
        </section>
      </div>

      <div className="wrap" id="classrooms">
        <h2 className="side-title">For classrooms</h2>
        <p className="lede">
          An adult reads these with children. Each one passed the same kid-friendly check as the{" "}
          <Link href="/kids">Kids section</Link>: a short read-aloud summary and discussion questions already filed with
          the story. The questions under the card are those questions. This page does not add a new one, and it does not
          ask for a child&apos;s name, age, school, or email.
        </p>
        {page.kids.length ? (
          <div className="grid">
            {page.kids.map((item) => (
              <HubCard
                key={item.story.slug}
                story={item.story}
                kicker="For classrooms"
                place={`${item.story.city ? `${item.story.city} · ` : ""}${formatStoryDate(item.story.date)}`}
                pinned={item.pinned}
                questions={item.story.kidQuestions}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>No classroom story yet</h3>
            <p>Kid-friendly everyday kindness stories will show here when the archive has them.</p>
            <Link className="btn btn-ink" href="/kids">
              Kids section
            </Link>
          </div>
        )}
        <p>
          More stories a teacher can read aloud are in the <Link href="/kids">Kids section</Link>. The day is also on the{" "}
          <Link href={calendarPath}>Good News Calendar</Link>, and the week is on the{" "}
          <Link href={weekPath}>week page</Link>.
        </p>
      </div>

      <div className="wrap" id="share">
        <h2 className="side-title">Share a line</h2>
        <p className="lede">Copy this sentence. This page does not load a share button from another site.</p>
        <ShareLines lines={[{ id: "rak-day", label: "Copy this line", text: share }]} />
        <h2 className="side-title">A resource, not a partnership</h2>
        <p className="lede">
          Dates on this page come from the Random Acts of Kindness Foundation&apos;s public site. {siteConfig.name} is
          not affiliated with the foundation and does not speak for it.
        </p>
        <div className="help-list">
          <a href={RAK_WEEK_URL} target="_blank" rel="noopener noreferrer">
            <span>
              Random Acts of Kindness Week
              <span className="from">The foundation&apos;s page for the week. Opens their site.</span>
            </span>
            <small>Opens site</small>
          </a>
          <a href={RAK_DAY_URL} target="_blank" rel="noopener noreferrer">
            <span>
              Random Acts of Kindness Day
              <span className="from">The foundation&apos;s page for February 17. Opens their site.</span>
            </span>
            <small>Opens site</small>
          </a>
          <a href={RAK_FOUNDATION_HOME} target="_blank" rel="noopener noreferrer">
            <span>
              Random Acts of Kindness Foundation
              <span className="from">The organization&apos;s home page. {siteConfig.name} is not a member or a partner.</span>
            </span>
            <small>Opens site</small>
          </a>
        </div>
      </div>
    </div>
  );
}
