import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PrintSectionButton } from "@/components/print-section-button";
import { StarterBox } from "@/components/starter-box";
import { StoryImage } from "@/components/story-image";
import { UsMap } from "@/components/us-map";
import { VerifiedBadge } from "@/components/verified-badge";
import { calendarObservancePath } from "@/lib/good-news-calendar";
import { formatStoryDate } from "@/lib/format";
import { currentHelp } from "@/lib/follow-ups";
import {
  MLK_CALENDAR_SLUG,
  MLK_EDITIONS,
  SERVICE_FINDERS,
  getMlkDayHub,
  isMlkEdition,
  mlkCrossFileNote,
  mlkDayDateLabel,
  mlkDayDescription,
  mlkDayJsonLd,
  mlkDayPath,
  mlkDayTitle,
  mlkEdition,
  mlkHelpAvailable,
} from "@/lib/mlk-day";
import { pageAlternates, xHandle } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { year: string };

export function generateStaticParams() {
  return MLK_EDITIONS.map((edition) => ({ year: String(edition.year) }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year: raw } = await params;
  const year = Number(raw);
  const edition = mlkEdition(year);
  if (!edition) return { robots: { index: false, follow: false } };
  const title = mlkDayTitle(year);
  const description = mlkDayDescription(edition);
  const path = mlkDayPath(year);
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
  question,
}: {
  story: Story;
  kicker: string;
  place: string;
  pinned: boolean;
  note?: string;
  priority?: boolean;
  id?: string;
  question?: string;
}) {
  const help = mlkHelpAvailable(story);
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
        {question ? (
          <p className="gn-kid">
            <span>Discussion question</span>
            {question}
          </p>
        ) : null}
        <VerifiedBadge source={story.sourceName} />
        <StarterBox story={story} />
      </div>
      <div className="foot vet-foot">
        <a className="source-link" href={story.sourceUrl} target="_blank" rel="noopener noreferrer">
          Read it on {story.sourceName}
        </a>
        {help ? (
          <Link href={`/story/${story.slug}#how-to-help`} className="howto">
            <svg className="ico" aria-hidden="true">
              <use href="#i-hand" />
            </svg>
            How to help
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export default async function MlkDayPage({ params }: { params: Promise<Params> }) {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isMlkEdition(year)) notFound();
  const edition = mlkEdition(year);
  if (!edition) notFound();
  const page = getMlkDayHub(year);
  const calendarPath = calendarObservancePath(MLK_CALENDAR_SLUG);
  const dateLabel = mlkDayDateLabel(edition.date);
  const coveredLabel =
    page.gaps.length === 0
      ? `Every state and Washington, D.C. has a ${edition.archiveYear} service story on this page.`
      : `${page.covered.length} of ${page.slots.length} places have a ${edition.archiveYear} service story, counting Washington, D.C.`;
  const firstImage = page.slots.findIndex((slot) => slot.story);

  return (
    <div className="page-block">
      <JsonLd data={mlkDayJsonLd(page)} />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>MLK Day of Service</span>
        </p>
        <p className="kicker">{dateLabel}</p>
        <h1>{mlkDayTitle(year)}</h1>
        <p className="lede">
          {dateLabel} is Martin Luther King Jr. Day in the United States. The federal holiday is observed on the third
          Monday of January. AmeriCorps, the federal agency for national service, describes it as the only federal
          holiday designated as a national day of service, and calls it a day on, not a day off. The King Holiday and
          Service Act of 1994, Public Law 103-304, authorized support for service opportunities tied to the holiday.
        </p>
        <p className="lede">
          In the sermon “The Drum Major Instinct,” preached at Ebenezer Baptist Church in Atlanta on February 4, 1968,
          Martin Luther King Jr. said, “everybody can be great, because everybody can serve.”
        </p>
        <p className="lede">
          The state list uses stories already in the {edition.archiveYear} archive about volunteering, service projects,
          cleanups, food drives, mentoring, or neighbors helping neighbors. Each card links to the story on this site and
          credits the outlet that reported it. {coveredLabel}
        </p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="link-pills">
          <a href="#states">States</a>
          <a href="#find">Find a project</a>
          <a href="#schools">Schools and families</a>
          <a href="#plan">Plan sheet</a>
          <Link href={calendarPath}>On the calendar</Link>
          <Link href="/kids">Kids section</Link>
        </p>
      </div>

      <div className="wrap" id="states">
        <h2 className="side-title">{edition.archiveYear} volunteers who showed up, by state</h2>
        <p className="lede">{coveredLabel}</p>
        {page.gaps.length ? (
          <p>
            No {edition.archiveYear} service story yet:{" "}
            {page.gaps.map((slot, index) => (
              <span key={slot.state.code}>
                {index > 0 ? ", " : null}
                <a href={`#mlk-${slot.state.slug}`}>{slot.state.name}</a>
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
            <a key={slot.state.code} href={`#mlk-${slot.state.slug}`} className={slot.story ? "has" : undefined}>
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
                <article key={slot.state.code} id={`mlk-${slot.state.slug}`} className="card vet-gap">
                  <div className="body">
                    <div className="place">
                      <Link href={`/state/${slot.state.slug}`}>{slot.state.name}</Link>
                    </div>
                    <h3>Still open: {slot.state.name}</h3>
                    <p>
                      This spot is waiting for a {edition.archiveYear} story about volunteering or neighbors helping in{" "}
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
                id={`mlk-${slot.state.slug}`}
                story={story}
                kicker={slot.state.name}
                place={`${slot.state.name} · ${formatStoryDate(story.date)}`}
                pinned={slot.pinned}
                note={mlkCrossFileNote(slot.state.code, story)}
                priority={index === firstImage}
              />
            );
          })}
        </div>
        {page.covered.some((slot) => slot.story && currentHelp(slot.story).links.length) ? (
          <p className="teacher-note">
            “How to help” opens the links already published on that story. “Do this where you live” appears when the story
            has a local starter.
          </p>
        ) : null}
      </div>

      <div className="wrap" id="find">
        <h2 className="side-title">Find a service project near you</h2>
        <p className="lede">
          These are free directories run by the organizations named. This page does not embed their tools, and it does not
          collect a city, a name, or an email. The search stays on their site.
        </p>
        <div className="help-list">
          {SERVICE_FINDERS.map((item) => (
            <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer">
              <span>
                {item.label}
                <span className="from">{item.note}</span>
              </span>
              <small>Opens site</small>
            </a>
          ))}
        </div>
      </div>

      <div className="wrap" id="schools">
        <h2 className="side-title">For schools and families</h2>
        <p className="lede">
          An adult reads these with children. Each one passed the same kid-friendly check as the classroom section: a
          short read-aloud summary and discussion questions already filed with the story. The question under the card is
          the first of those. This page does not ask for a child&apos;s name, age, school, or email.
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
                question={item.story.kidQuestions?.[0]}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>No classroom story yet</h3>
            <p>Kid-friendly service stories from {edition.archiveYear} will show here when the archive has them.</p>
            <Link className="btn btn-ink" href="/kids">
              Kids section
            </Link>
          </div>
        )}
        <p>
          More stories a teacher can read aloud are in the <Link href="/kids">Kids section</Link>. The day is also on the{" "}
          <Link href={calendarPath}>Good News Calendar</Link>.
        </p>

        <section className="service-plan" id="plan">
          <p className="kicker">Printable · one page</p>
          <h2>Our Day of Service</h2>
          <p className="teacher-note">
            For a family or a class. Fill this in on paper. Nothing on this sheet is sent to {siteConfig.name} or to anyone
            else.
          </p>
          <p>
            <strong>Date.</strong> {dateLabel}
          </p>
          <p>
            Our group <span className="plan-line" />
          </p>
          <h3>Choose one job, or write your own</h3>
          <ul className="plan-choices">
            <li>
              <span className="plan-box" aria-hidden="true" />
              Pick up litter with a grown-up in a park or schoolyard you already use.
            </li>
            <li>
              <span className="plan-box" aria-hidden="true" />
              Help with a food drive the school, pantry, or congregation is already running.
            </li>
            <li>
              <span className="plan-box" aria-hidden="true" />
              Write a short thank-you to someone who helps your day.
            </li>
            <li>
              <span className="plan-box" aria-hidden="true" />
              Do a chore a neighbor you know has already asked for.
            </li>
          </ul>
          <p>
            What we will do <span className="plan-line" />
          </p>
          <p>
            Where <span className="plan-line" />
          </p>
          <p>
            Grown-up with us <span className="plan-line" />
          </p>
          <p>
            What we already have <span className="plan-line" />
          </p>
          <p>
            Afterward, one sentence <span className="plan-line plan-line-long" />
          </p>
          <p className="teacher-note">
            Children stay with a grown-up they know. Stay off roads. Do not go to a stranger&apos;s home. Do not collect
            money. Do not write a full name, age, school, address, or email.
          </p>
          <p className="print-only">
            {siteConfig.name} · MLK Day of Service · {dateLabel}
          </p>
          <div className="print-actions">
            <PrintSectionButton bodyClass="print-service-plan" label="Print Our Day of Service" />
          </div>
        </section>
      </div>
    </div>
  );
}
