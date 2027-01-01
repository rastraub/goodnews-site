import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { StoryImage } from "@/components/story-image";
import { UsMap } from "@/components/us-map";
import { VerifiedBadge } from "@/components/verified-badge";
import { getCategory } from "@/lib/categories";
import { countryName } from "@/lib/countries";
import { openGraphImage } from "@/lib/feed-image";
import {
  FIRST_BABIES_2027_DESCRIPTION,
  FIRST_BABIES_2027_HEADING,
  FIRST_BABIES_2027_PATH,
  FIRST_BABIES_2027_START,
  FIRST_BABIES_2027_TITLE,
  firstBabiesRobots,
  getFirstBabies2027Hub,
  statesCoveredLabel,
} from "@/lib/first-babies-2027";
import { listingJsonLd, listingMeta } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import { mountainDay } from "@/lib/weeks";
import { siteConfig } from "@/site.config";

export function generateMetadata(): Metadata {
  const hub = getFirstBabies2027Hub();
  const image = hub.imageStory ? openGraphImage(hub.imageStory) : undefined;
  return {
    ...listingMeta({
      title: FIRST_BABIES_2027_TITLE,
      description: FIRST_BABIES_2027_DESCRIPTION,
      base: FIRST_BABIES_2027_PATH,
      page: 1,
      total: 1,
      image,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    robots: firstBabiesRobots(hub.indexable),
  };
}

function StoryTile({
  story,
  kicker,
  pinned,
  priority = false,
  id,
}: {
  story: Story;
  kicker: string;
  pinned: boolean;
  priority?: boolean;
  id?: string;
}) {
  const category = getCategory(story.category);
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
        <span className="cat" style={{ color: category?.color ?? "#24537F" }}>
          {kicker}
        </span>
      </Link>
      <div className="body">
        <div className="place">
          {story.place ?? story.city}
          {pinned ? " · Pinned" : ""}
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
        <Link href={`/story/${story.slug}`}>The story</Link>
      </div>
    </article>
  );
}

function GapCard({ title, body, id }: { title: string; body: string; id?: string }) {
  return (
    <article id={id} className="card fb-gap">
      <div className="body">
        <h3>{title}</h3>
        <p>{body}</p>
        <Link className="btn btn-ink" href="/submit">
          Submit a story
        </Link>
      </div>
    </article>
  );
}

function SubscribeCta() {
  return (
    <p className="fb-cta" style={{ marginTop: 16 }}>
      <Link className="btn btn-ink" href="/subscribe">
        Get the Daily Top 5
      </Link>
    </p>
  );
}

export default function FirstBabies2027Page() {
  const hub = getFirstBabies2027Hub();
  const coveredLabel = statesCoveredLabel(hub.statesCovered);
  const dcCovered = hub.covered.some((slot) => slot.state.code === "DC");
  const firstImage = hub.slots.findIndex((slot) => slot.story);
  const waitingForNewYear = mountainDay() < FIRST_BABIES_2027_START;

  return (
    <>
      <div className="page-block">
        {hub.indexable ? (
          <JsonLd
            data={listingJsonLd({
              name: FIRST_BABIES_2027_TITLE,
              description: FIRST_BABIES_2027_DESCRIPTION,
              path: FIRST_BABIES_2027_PATH,
              crumbs: [
                { name: "Today", path: "/" },
                { name: "First Babies of 2027", path: FIRST_BABIES_2027_PATH },
              ],
              stories: hub.stories,
            })}
          />
        ) : null}
        <div className="wrap page-hero">
          <p className="crumbs">
            <Link href="/">Today</Link>
            <span aria-hidden="true">/</span>
            <span>First Babies of 2027</span>
          </p>
          <p className="kicker">January 1, 2027</p>
          <h1>{FIRST_BABIES_2027_HEADING}</h1>
          <p className="lede">
            Every New Year&apos;s Day, hospitals and local newsrooms share the first baby born in 2027. This page gathers
            those stories: one card for each US state, then a short Around the world list. Each story credits the
            hospital and the local outlet, and links to the original report.
          </p>
          <p className="lede" style={{ marginTop: 12 }}>
            {coveredLabel}
            {dcCovered ? ". Washington, D.C. also has a story." : "."}
          </p>
          <p className="byline" style={{ marginTop: 18 }}>
            By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          </p>
          {hub.empty ? null : (
            <p className="link-pills">
              <a href="#states">States</a>
              {hub.world.length ? <a href="#world">Around the world</a> : null}
              <Link href="/subscribe">Daily Top 5</Link>
            </p>
          )}
        </div>

        {hub.empty ? (
          <div className="wrap">
            <section className="classroom-box" id="check-back">
              <h2>{waitingForNewYear ? "Check back on January 1" : "First-baby stories will land here as they are published"}</h2>
              <p>
                {waitingForNewYear
                  ? "First-baby stories start arriving on New Year's Day. Until then this page stays quiet. Sign up for the Daily Top 5 and we will send five verified good-news stories each morning, including these welcomes once they are published."
                  : "Hospitals and local newsrooms share first-baby stories around New Year's Day. This page stays quiet until those reports are checked. Sign up for the Daily Top 5 and we will send five verified good-news stories each morning, including these welcomes once they are published."}
              </p>
            </section>
            <SubscribeCta />
          </div>
        ) : (
          <>
            <div className="wrap" id="states">
              <h2 className="side-title">Find a state</h2>
              <p className="lede">
                {coveredLabel}. Gold marks a first-baby story. An open state is waiting for a hospital or local report.
              </p>
              <div className="fb-map-wrap">
                <UsMap
                  highlighted={hub.covered.map((slot) => slot.state.code)}
                  legend={[{ swatch: "#FFD36E", label: "Story on this page" }]}
                  labels={false}
                />
              </div>
              <nav className="state-index" aria-label="States">
                {hub.slots.map((slot) => (
                  <a key={slot.state.code} href={`#fb-${slot.state.slug}`} className={slot.story ? "has" : undefined}>
                    <span>{slot.state.name}</span>
                    {slot.story ? <span className="count">Story</span> : <span className="open">Open</span>}
                  </a>
                ))}
              </nav>
              <h2 className="side-title" id="stories">
                The stories
              </h2>
              <div className="grid">
                {hub.slots.map((slot, index) => {
                  const story = slot.story;
                  if (!story) {
                    return (
                      <GapCard
                        key={slot.state.code}
                        id={`fb-${slot.state.slug}`}
                        title={`Still open: ${slot.state.name}`}
                        body={`This spot is waiting for a first-baby story from ${slot.state.name}, credited to the hospital and the local outlet.`}
                      />
                    );
                  }
                  return (
                    <StoryTile
                      key={slot.state.code}
                      id={`fb-${slot.state.slug}`}
                      story={story}
                      kicker={slot.state.name}
                      pinned={slot.pinned}
                      priority={index === firstImage}
                    />
                  );
                })}
              </div>
            </div>

            {hub.world.length ? (
              <div className="wrap" id="world">
                <h2 className="side-title">Around the world</h2>
                <p className="lede">
                  First-baby stories from outside the United States, credited to the hospital and the local outlet.
                </p>
                <div className="grid">
                  {hub.world.map((item, index) => (
                    <StoryTile
                      key={item.story.slug}
                      story={item.story}
                      kicker={countryName(item.story.country)}
                      pinned={item.pinned}
                      priority={firstImage < 0 && index === 0}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            <div className="wrap">
              <SubscribeCta />
            </div>
          </>
        )}
      </div>
      <EmailSignup id="first-babies-email" />
    </>
  );
}
