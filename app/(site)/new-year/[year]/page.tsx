import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { ShareButtons } from "@/components/share-buttons";
import { StoryImage } from "@/components/story-image";
import { VerifiedBadge } from "@/components/verified-badge";
import { getCategory } from "@/lib/categories";
import { placeLabel } from "@/lib/present";
import { listingMeta } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import {
  formatUtcOffset,
  getNewYear,
  NEW_YEAR_DESCRIPTION,
  NEW_YEAR_PATH,
  NEW_YEAR_SHARE,
  NEW_YEAR_TITLE,
  NEW_YEAR_YEAR,
  newYearIntro,
  newYearJsonLd,
  type NewYearStopView,
} from "@/lib/new-year";
import { siteConfig } from "@/site.config";

/**
 * Static at build, like the other archive pages. This site publishes on
 * deploy and does not set a time-based ISR interval. January 1 and January 2
 * stories are read from the archive here, so the daily publishing deploy
 * shows them without a change to this file.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { year: string };

export function generateStaticParams() {
  return [{ year: String(NEW_YEAR_YEAR) }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year } = await params;
  if (Number(year) !== NEW_YEAR_YEAR) return { robots: { index: false, follow: false } };
  return {
    ...listingMeta({
      title: NEW_YEAR_TITLE,
      description: NEW_YEAR_DESCRIPTION,
      base: NEW_YEAR_PATH,
      page: 1,
      total: 1,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  };
}

function StoryTile({ story, pinned, priority = false }: { story: Story; pinned: boolean; priority?: boolean }) {
  const category = getCategory(story.category);
  return (
    <article className="card">
      <Link href={`/story/${story.slug}`} className="ph">
        <StoryImage
          src={story.image}
          alt={story.imageAlt}
          sizes="(max-width: 700px) 100vw, 720px"
          priority={priority}
          treatment={story.imageTreatment}
        />
        <span className="cat" style={{ color: category?.color ?? "#24537F" }}>
          {placeLabel(story)}
        </span>
      </Link>
      <div className="body">
        <div className="place">
          {placeLabel(story)}
          {pinned ? " · Pinned" : ""}
        </div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        <p>{story.dek}</p>
        <VerifiedBadge source={story.sourceName} />
      </div>
    </article>
  );
}

function StopBlock({ stop, index, priority = false }: { stop: NewYearStopView<Story>; index: number; priority?: boolean }) {
  if (!stop.story) return null;
  return (
    <div className="wrap" id={stop.id}>
      <h3 className="side-title">
        {index}. {stop.place}
      </h3>
      <p className="lede">
        {stop.mountain} · {stop.utc} · {formatUtcOffset(stop.offsetMinutes)}
        {stop.detail ? ` · ${stop.detail}` : ""}
      </p>
      <StoryTile story={stop.story} pinned={stop.pinned} priority={priority} />
    </div>
  );
}

export default async function NewYearPage({ params }: { params: Promise<Params> }) {
  const { year } = await params;
  if (Number(year) !== NEW_YEAR_YEAR) notFound();
  const page = getNewYear();
  const lead = page.stops[0]?.story;

  return (
    <>
      <div className="page-block">
        <JsonLd data={newYearJsonLd(page)} />
        <div className="wrap page-hero">
          <p className="crumbs">
            <Link href="/">Today</Link>
            <span aria-hidden="true">/</span>
            <Link href="/world">World</Link>
            <span aria-hidden="true">/</span>
            <span>New Year</span>
          </p>
          <p className="kicker">January 1, {NEW_YEAR_YEAR}</p>
          <h1>{NEW_YEAR_TITLE}</h1>
          <p className="lede">{newYearIntro(page)}</p>
          <p className="byline">
            By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          </p>
          <p className="link-pills">
            <a href="#follow-midnight">Follow midnight</a>
            <a href="#first-good-news">The first good news of 2027</a>
            <Link href="/world">Good news around the world</Link>
            <Link href="/year-in-review/2026">2026 year in review</Link>
          </p>
        </div>
        <div id="follow-midnight">
          <div className="wrap">
            <h2 className="side-title">Follow midnight</h2>
            <p className="lede">
              {page.stops.length} {page.stops.length === 1 ? "stop" : "stops"}, in the order local midnight arrives. Each one is a story already in the archive.
            </p>
          </div>
          {page.stops.map((stop, index) => (
            <StopBlock key={stop.id} stop={stop} index={index + 1} priority={stop.story?.slug === lead?.slug} />
          ))}
        </div>
        <div className="wrap" id="first-good-news">
          <h2 className="side-title">The first good news of 2027</h2>
          {page.live.open ? (
            page.live.groups.length ? (
              page.live.groups.map((group) => (
                <section key={group.code} aria-labelledby={`new-year-${group.code}`}>
                  <h3 className="side-title" id={`new-year-${group.code}`}>
                    {group.name}
                  </h3>
                  <div className="grid">
                    {group.stories.map((story) => (
                      <StoryTile key={story.slug} story={story} pinned={false} />
                    ))}
                  </div>
                </section>
              ))
            ) : (
              <p className="lede">{page.live.note}</p>
            )
          ) : (
            <p className="lede">{page.live.note}</p>
          )}
        </div>
        <div className="wrap" id="share">
          <p className="lede">
            The 2026 roundup is in the <Link href="/year-in-review/2026">year in review</Link>. More places are on{" "}
            <Link href="/world">good news around the world</Link>.
          </p>
          <p className="lede">{NEW_YEAR_SHARE}</p>
          <div style={{ marginTop: 14 }}>
            <ShareButtons title={NEW_YEAR_TITLE} path={NEW_YEAR_PATH} text={NEW_YEAR_SHARE} />
          </div>
        </div>
      </div>
      <EmailSignup id="new-year-email" />
    </>
  );
}
