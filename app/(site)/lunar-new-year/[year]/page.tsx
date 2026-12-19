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
  flagEmoji,
  getLunarNewYear,
  LUNAR_NEW_YEAR_DESCRIPTION,
  LUNAR_NEW_YEAR_PATH,
  LUNAR_NEW_YEAR_SHARE,
  LUNAR_NEW_YEAR_TITLE,
  LUNAR_NEW_YEAR_YEAR,
  lunarIntro,
  lunarNewYearJsonLd,
  type LunarPlacePick,
  type LunarStoryPick,
} from "@/lib/lunar-new-year";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { year: string };

export function generateStaticParams() {
  return [{ year: String(LUNAR_NEW_YEAR_YEAR) }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year } = await params;
  if (Number(year) !== LUNAR_NEW_YEAR_YEAR) return { robots: { index: false, follow: false } };
  return {
    ...listingMeta({
      title: LUNAR_NEW_YEAR_TITLE,
      description: LUNAR_NEW_YEAR_DESCRIPTION,
      base: LUNAR_NEW_YEAR_PATH,
      page: 1,
      total: 1,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  };
}

function StoryTile({
  story,
  kicker,
  pinned,
  priority = false,
}: {
  story: Story;
  kicker: string;
  pinned: boolean;
  priority?: boolean;
}) {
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

function PlaceSection({ places, leadSlug }: { places: LunarPlacePick<Story>[]; leadSlug?: string }) {
  return (
    <div className="wrap" id="places">
      <h2 className="side-title">Across Asia and beyond</h2>
      <p className="lede">
        One verified story from each place that marks Lunar New Year. Mongolia&apos;s Tsagaan Sar can fall on a different day. A
        place with no matching story is left off this list.
      </p>
      <div className="grid">
        {places.map((place) => (
          <StoryTile
            key={place.code}
            story={place.story}
            kicker={`${place.name} · ${place.localName}`}
            pinned={place.pinned}
            priority={place.story.slug === leadSlug}
          />
        ))}
      </div>
    </div>
  );
}

function CelebratingSection({ picks }: { picks: LunarStoryPick<Story>[] }) {
  return (
    <div className="wrap" id="celebrating-here">
      <h2 className="side-title">Celebrating Here</h2>
      <p className="lede">
        Stories from the United States, Canada, the United Kingdom, and Australia about Asian-American and other diaspora
        communities, Chinatowns, festivals, and cultural groups.
      </p>
      <div className="grid">
        {picks.map((pick) => (
          <StoryTile key={pick.story.slug} story={pick.story} kicker="Celebrating Here" pinned={pick.pinned} />
        ))}
      </div>
    </div>
  );
}

function KidsSection({ picks }: { picks: LunarStoryPick<Story>[] }) {
  return (
    <div className="wrap" id="for-kids">
      <h2 className="side-title">For kids and families</h2>
      <p className="lede">
        These stories are marked kid-friendly in the archive. Each one keeps a single discussion question already written for
        a class or a family. More classroom stories are on the <Link href="/kids">kids page</Link>.
      </p>
      <div className="grid">
        {picks.map((pick) => (
          <article key={pick.story.slug} className="card">
            <div className="body">
              <div className="place">
                {placeLabel(pick.story)}
                {pick.pinned ? " · Pinned" : ""}
              </div>
              <h3>
                <Link href={`/story/${pick.story.slug}`}>{pick.story.title}</Link>
              </h3>
              <p>Talk about it: {pick.question}</p>
              <VerifiedBadge source={pick.story.sourceName} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default async function LunarNewYearPage({ params }: { params: Promise<Params> }) {
  const { year } = await params;
  if (Number(year) !== LUNAR_NEW_YEAR_YEAR) notFound();
  const page = getLunarNewYear();
  const countryLabel = page.countries.length === 1 ? "country or territory" : "countries and territories";
  const leadSlug = page.places[0]?.story.slug;
  const [first, second, third] = lunarIntro();

  return (
    <>
      <div className="page-block">
        <JsonLd data={lunarNewYearJsonLd(page)} />
        <div className="wrap page-hero">
          <p className="crumbs">
            <Link href="/">Today</Link>
            <span aria-hidden="true">/</span>
            <Link href="/world">World</Link>
            <span aria-hidden="true">/</span>
            <span>Lunar New Year</span>
          </p>
          <p className="kicker">Saturday, February 6, {LUNAR_NEW_YEAR_YEAR}</p>
          <h1>{LUNAR_NEW_YEAR_TITLE}.</h1>
          <p className="lede">{first}</p>
          <p className="lede">{second}</p>
          <p className="lede">{third}</p>
          <p className="byline">
            By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          </p>
          <p className="lede">
            {page.countries.length
              ? `Stories from ${page.countries.length} ${countryLabel}.`
              : "None of these places has a matching story in the archive yet."}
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
            {page.places.length ? <a href="#places">Across Asia and beyond</a> : null}
            {page.celebratingHere.length ? <a href="#celebrating-here">Celebrating Here</a> : null}
            {page.kids.length ? <a href="#for-kids">For kids and families</a> : null}
            <Link href="/kids">Good news for kids</Link>
            <Link href="/world">Good news around the world</Link>
          </p>
          <p className="lede">
            <a href="https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt">Hong Kong Observatory calendar for 2027</a>
            {" · "}
            <a href="https://www.timeanddate.com/holidays/common/lunar-new-year">Lunar New Year dates from timeanddate</a>
          </p>
        </div>
        {page.places.length ? <PlaceSection places={page.places} leadSlug={leadSlug} /> : null}
        {page.celebratingHere.length ? <CelebratingSection picks={page.celebratingHere} /> : null}
        {page.kids.length ? <KidsSection picks={page.kids} /> : null}
        <div className="wrap" id="share">
          <h2 className="side-title">Share the new year</h2>
          <p className="lede">{LUNAR_NEW_YEAR_SHARE}</p>
          <div style={{ marginTop: 14 }}>
            <ShareButtons title={LUNAR_NEW_YEAR_TITLE} path={LUNAR_NEW_YEAR_PATH} text={LUNAR_NEW_YEAR_SHARE} />
          </div>
        </div>
      </div>
      <EmailSignup id="lunar-new-year-email" />
    </>
  );
}
