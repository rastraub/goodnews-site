import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { ShareButtons } from "@/components/share-buttons";
import { StoryImage } from "@/components/story-image";
import { UsMap } from "@/components/us-map";
import { VerifiedBadge } from "@/components/verified-badge";
import { getCategory } from "@/lib/categories";
import { openGraphImage } from "@/lib/feed-image";
import { placeLabel } from "@/lib/present";
import { listingMeta } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import {
  VALENTINES_DESCRIPTION,
  VALENTINES_PATH,
  VALENTINES_PRINT_PATH,
  VALENTINES_SHARE,
  VALENTINES_TITLE,
  getValentinesHub,
  valentinesJsonLd,
  type ValentinesPick,
} from "@/lib/valentines-2027";
import { siteConfig } from "@/site.config";

export function generateMetadata(): Metadata {
  const hub = getValentinesHub();
  const image = hub.imageStory ? openGraphImage(hub.imageStory) : undefined;
  return {
    ...listingMeta({
      title: VALENTINES_TITLE,
      description: VALENTINES_DESCRIPTION,
      base: VALENTINES_PATH,
      page: 1,
      total: 1,
      image,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  };
}

function StoryTile({ pick, priority = false }: { pick: ValentinesPick; priority?: boolean }) {
  const story = pick.story;
  const category = getCategory(story.category);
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
        <span className="cat" style={{ color: category?.color ?? "#24537F" }}>
          {placeLabel(story)}
        </span>
      </Link>
      <div className="body">
        <div className="place">{pick.pinned ? "Pinned" : placeLabel(story)}</div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        <p>{story.dek}</p>
        <VerifiedBadge source={story.sourceName} />
      </div>
    </article>
  );
}

function KidStory({ story, question }: { story: Story; question: string }) {
  return (
    <article className="card">
      <div className="body">
        <div className="place">{placeLabel(story)}</div>
        <h3>
          <Link href={`/story/${story.slug}`}>{story.title}</Link>
        </h3>
        <p>{story.kidSummary}</p>
        <p className="vday-question">
          <span>Discussion question</span>
          {question}
        </p>
      </div>
    </article>
  );
}

export default function Valentines2027Page() {
  const hub = getValentinesHub();
  const stateLabel = hub.stateCount === 1 ? "1 state" : `${hub.stateCount} states`;
  const lead = hub.stories[0];

  return (
    <div className="page-block">
      <JsonLd data={valentinesJsonLd(hub)} />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>Love Thy Neighbor</span>
        </p>
        <p className="kicker">February 8–14, 2027</p>
        <h1>Love Thy Neighbor: Good News from Next Door.</h1>
        <p className="lede">
          This week is for the people next door. Every story on this page is already in the archive. The set includes
          shoveled walks, raked yards, repaired roofs and porches, meals carried to someone, and neighbors who stepped
          in for a family. Each one is checked and linked to the original report.
        </p>
        <p className="lede">
          The stories come from {stateLabel}
          {hub.other.length ? ", plus a few places outside the United States" : ""}. A kid-safe set is below, with one
          discussion question taken from that story. The printable cards are for a senior center or a care home. Call
          the facility first. This site does not contact any facility.
        </p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <dl className="vday-count">
          <div>
            <dt>States</dt>
            <dd>{hub.stateCount}</dd>
          </div>
          <div>
            <dt>Stories</dt>
            <dd>{hub.stories.length}</dd>
          </div>
          <div>
            <dt>Kid-safe</dt>
            <dd>{hub.kids.length}</dd>
          </div>
        </dl>
        <p className="link-pills">
          <a href="#states">By state</a>
          <a href="#kids">Kid-safe stories</a>
          <Link href="/valentines/2027/print">Valentines for a Senior Center</Link>
          <Link href="/calendar/valentines-day">Valentine&apos;s Day on the calendar</Link>
          <Link href="/kids">Kids section</Link>
          <Link href="/topic/neighbors">Neighbor stories</Link>
        </p>
      </div>

      <div className="wrap" id="states">
        <h2 className="side-title">Good news from next door</h2>
        <p className="lede">
          {stateLabel} {hub.stateCount === 1 ? "has" : "have"} at least one matching story. Gold marks a state on this
          page.
        </p>
        {hub.groups.length ? (
          <div className="fr-map-wrap">
            <UsMap
              highlighted={hub.groups.map((group) => group.state.code)}
              legend={[{ swatch: "#FFD36E", label: "Story on this page" }]}
              labels={false}
            />
          </div>
        ) : (
          <p>No state has a matching story in the archive yet.</p>
        )}
        {hub.groups.map((group) => (
          <section key={group.state.code} id={`vday-${group.state.slug}`} aria-labelledby={`h-${group.state.slug}`}>
            <h2 className="side-title" id={`h-${group.state.slug}`}>
              <Link href={`/state/${group.state.slug}`}>{group.state.name}</Link>
            </h2>
            <div className="grid">
              {group.stories.map((pick) => (
                <StoryTile key={pick.story.slug} pick={pick} priority={pick.story.slug === lead?.slug} />
              ))}
            </div>
          </section>
        ))}
        {hub.other.map((group) => (
          <section key={group.label}>
            <h2 className="side-title">{group.label}</h2>
            <div className="grid">
              {group.stories.map((pick) => (
                <StoryTile key={pick.story.slug} pick={pick} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="wrap" id="kids">
        <h2 className="side-title">Kid-safe stories</h2>
        <p className="lede">
          These stories are already marked for a classroom. The summary is the one a teacher can read aloud. The
          question is the first discussion question on that story.
        </p>
        {hub.kids.length ? (
          <div className="grid">
            {hub.kids.map((item) => (
              <KidStory key={item.story.slug} story={item.story} question={item.question} />
            ))}
          </div>
        ) : (
          <p>No kid-safe story in this set yet.</p>
        )}
        <p>
          <Link className="btn btn-ink" href={VALENTINES_PRINT_PATH}>
            Print the senior-center cards
          </Link>
        </p>
      </div>

      <div className="wrap" id="share">
        <h2 className="side-title">Share this page</h2>
        <ShareButtons title={VALENTINES_TITLE} path={VALENTINES_PATH} text={VALENTINES_SHARE} />
      </div>
      <EmailSignup />
    </div>
  );
}
