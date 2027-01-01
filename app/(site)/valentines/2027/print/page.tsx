import type { Metadata } from "next";
import Link from "next/link";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { JsonLd } from "@/components/json-ld";
import { openGraphImage } from "@/lib/feed-image";
import { absoluteUrl, listingMeta } from "@/lib/seo";
import {
  VALENTINES_PATH,
  VALENTINES_PRINT_DESCRIPTION,
  VALENTINES_PRINT_PATH,
  VALENTINES_PRINT_TITLE,
  getValentinesHub,
  valentinesJsonLd,
} from "@/lib/valentines-2027";
import { siteConfig } from "@/site.config";

export function generateMetadata(): Metadata {
  const hub = getValentinesHub();
  const image = hub.imageStory ? openGraphImage(hub.imageStory) : undefined;
  return {
    ...listingMeta({
      title: VALENTINES_PRINT_TITLE,
      description: VALENTINES_PRINT_DESCRIPTION,
      base: VALENTINES_PRINT_PATH,
      page: 1,
      total: 1,
      image,
    }),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  };
}

export default function ValentinesPrintPage() {
  const hub = getValentinesHub();
  return (
    <div className="page-block">
      <JsonLd data={valentinesJsonLd(hub, VALENTINES_PRINT_PATH)} />
      <div className="wrap page-hero vday-kit">
        <p className="crumbs no-print">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href="/valentines/2027">Love Thy Neighbor</Link>
          <span aria-hidden="true">/</span>
          <span>Senior-center cards</span>
        </p>
        <p className="kicker">February 8–14, 2027</p>
        <h1>Valentines for a Senior Center.</h1>
        <p className="lede">
          A printable kit for teachers, families, scouts, and faith groups. The how-to is one page. Each card has lines
          to fill in, plus a real kid-safe story from the archive.
        </p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="no-print">
          <PrintButton label="Print this kit" />
        </p>

        <section className="vday-howto" aria-labelledby="vday-howto">
          <h2 id="vday-howto">How to share the cards</h2>
          <p>For teachers, families, scouts, and faith groups.</p>
          <ol>
            <li>Call the senior center or care home first. Ask whether they accept cards.</li>
            <li>Ask about their rules. Confirm no glitter and no food, and ask them to confirm first names only.</li>
            <li>Kids sign first names only. Leave off a last name, age, school, address, phone number, email, and photo.</li>
            <li>
              {siteConfig.name} does not contact any senior center or care home. The call is yours. We do not contact
              any facility.
            </li>
          </ol>
          <p className="vday-note">
            <strong>Privacy.</strong> Kids sign first names only. A card should not name a school, a class, a last
            name, or where a child lives.
          </p>
        </section>

        <div className="vday-cards">
          {hub.cards.map((card) => {
            const href = absoluteUrl(`/story/${card.story.slug}`);
            return (
              <article className="vday-card" key={card.story.slug}>
                <p className="kicker">For a neighbor</p>
                <h2>{card.prompt}</h2>
                <div className="vday-lines" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <p className="vday-blurb">{card.blurb}</p>
                <p>
                  <Link href={`/story/${card.story.slug}`}>Read the story</Link>
                </p>
                <p className="vday-sign">Your first name: ________</p>
                <p className="vday-url">{href}</p>
              </article>
            );
          })}
        </div>

        <p className="no-print">
          <Link href={VALENTINES_PATH}>Back to Love Thy Neighbor</Link>
        </p>
      </div>
    </div>
  );
}
