import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { ShareButtons } from "@/components/share-buttons";
import { StoryImage } from "@/components/story-image";
import { VerifiedBadge } from "@/components/verified-badge";
import { getCategory } from "@/lib/categories";
import { countryName } from "@/lib/countries";
import { placeLabel } from "@/lib/present";
import { stateName } from "@/lib/states";
import { listingMeta } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import {
  flagEmoji,
  getSolstice,
  SOLSTICE_DESCRIPTION,
  SOLSTICE_PATH,
  SOLSTICE_SHARE,
  SOLSTICE_TITLE,
  SOLSTICE_YEAR,
  solsticeIntro,
  solsticeJsonLd,
  type SolsticeSection,
} from "@/lib/solstice";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { year: string };

export function generateStaticParams() {
  return [{ year: String(SOLSTICE_YEAR) }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year } = await params;
  if (Number(year) !== SOLSTICE_YEAR) return { robots: { index: false, follow: false } };
  return {
    ...listingMeta({
      title: SOLSTICE_TITLE,
      description: SOLSTICE_DESCRIPTION,
      base: SOLSTICE_PATH,
      page: 1,
      total: 1,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  };
}

function StoryTile({ story, kicker, pinned, priority = false }: { story: Story; kicker: string; pinned: boolean; priority?: boolean }) {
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
          {kicker}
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

function SectionBlock({ section, leadSlug }: { section: SolsticeSection<Story>; leadSlug?: string }) {
  return (
    <div className="wrap" id={section.anchor}>
      <h2 className="side-title">{section.title}</h2>
      <p className="lede">{section.intro}</p>
      {section.picks.length ? (
        <div className="grid">
          {section.picks.map((pick) => (
            <StoryTile
              key={pick.story.slug}
              story={pick.story}
              kicker={
                pick.story.country === "US"
                  ? pick.story.state === "AK"
                    ? "Alaska"
                    : stateName(pick.story.state)
                  : countryName(pick.story.country)
              }
              pinned={pick.pinned}
              priority={pick.story.slug === leadSlug}
            />
          ))}
        </div>
      ) : (
        <article className="card">
          <div className="body">
            <h3>No story in this section yet</h3>
            <p>The archive does not have a story that clears this section. A tip can fill it on a later deploy.</p>
            <Link className="btn btn-ink" href="/submit">
              Submit a story
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}

export default async function SolsticePage({ params }: { params: Promise<Params> }) {
  const { year } = await params;
  if (Number(year) !== SOLSTICE_YEAR) notFound();
  const page = getSolstice();
  const countryLabel = page.countries.length === 1 ? "country" : "countries";
  const leadSlug = page.stories[0]?.slug;

  return (
    <>
      <div className="page-block">
        <JsonLd data={solsticeJsonLd(page)} />
        <div className="wrap page-hero">
          <p className="crumbs">
            <Link href="/">Today</Link>
            <span aria-hidden="true">/</span>
            <Link href="/world">World</Link>
            <span aria-hidden="true">/</span>
            <span>Solstice</span>
          </p>
          <p className="kicker">December 21, {SOLSTICE_YEAR}</p>
          <h1>{SOLSTICE_TITLE}.</h1>
          <p className="lede">{solsticeIntro()}</p>
          <p className="byline">
            By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          </p>
          <p className="lede">
            Stories from {page.countries.length} {countryLabel}.
          </p>
          {page.countries.length ? (
            <p className="link-pills">
              {page.countries.map((country) => (
                <Link key={country.code} href={`/country/${country.slug}`}>
                  <span aria-hidden="true">{flagEmoji(country.code)} </span>
                  {country.name}
                </Link>
              ))}
            </p>
          ) : null}
          <p className="link-pills">
            <a href="#longest-night">Where the night is longest</a>
            <a href="#summer">Where it&apos;s summer</a>
            <a href="#lights">Lights in the dark</a>
            <Link href="/world">Good news around the world</Link>
          </p>
        </div>
        {page.sections.map((section) => (
          <SectionBlock key={section.id} section={section} leadSlug={leadSlug} />
        ))}
        <div className="wrap" id="share">
          <h2 className="side-title">Share the solstice</h2>
          <p className="lede">{SOLSTICE_SHARE}</p>
          <div style={{ marginTop: 14 }}>
            <ShareButtons title={SOLSTICE_TITLE} path={SOLSTICE_PATH} text={SOLSTICE_SHARE} />
          </div>
        </div>
      </div>
      <EmailSignup id="solstice-email" />
    </>
  );
}
