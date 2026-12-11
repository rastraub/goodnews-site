import type { Metadata } from "next";
import Link from "next/link";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { Top5CardActions } from "@/components/top5-card-actions";
import { largePrintPlace } from "@/lib/large-print";
import { listingJsonLd, pageAlternates } from "@/lib/seo";
import {
  buildTop5Card,
  firstQueryValue,
  TOP5_CARD_HEIGHT,
  TOP5_CARD_PAGE_TITLE,
  TOP5_CARD_PATH,
  TOP5_CARD_WIDTH,
} from "@/lib/top5-card";
import { ogSize } from "@/lib/og";
import { siteConfig } from "@/site.config";

// A literal, so the segment config stays valid. Matches TOP5_CARD_REVALIDATE_SECONDS.
export const revalidate = 3600;

const CRUMBS = [
  { name: "Today", path: "/" },
  { name: "Top 5 image", path: TOP5_CARD_PATH },
];

type Query = { date?: string | string[] };
type Props = { searchParams?: Promise<Query> };

async function loadCard(searchParams: Props["searchParams"]) {
  const query = searchParams ? await searchParams : {};
  return buildTop5Card({ requested: firstQueryValue(query.date) });
}

export async function generateMetadata({ searchParams }: Props = {}): Promise<Metadata> {
  const card = await loadCard(searchParams);
  const description = card.description;
  const title = card.pageTitle;
  return {
    title,
    description,
    alternates: pageAlternates(TOP5_CARD_PATH),
    robots: card.query
      ? { index: false, follow: true }
      : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      url: TOP5_CARD_PATH,
      title,
      description,
      images: [
        {
          url: card.ogPath,
          width: ogSize.width,
          height: ogSize.height,
          alt: card.alt,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [card.ogPath],
    },
  };
}

export default async function Top5CardPage({ searchParams }: Props) {
  const card = await loadCard(searchParams);
  return (
    <div className="page-block">
      <JsonLd
        data={listingJsonLd({
          name: TOP5_CARD_PAGE_TITLE,
          description: card.description,
          path: TOP5_CARD_PATH,
          crumbs: CRUMBS,
          stories: card.stories,
        })}
      />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <span>Top 5 image</span>
        </p>
        <p className="kicker">{card.dateLabel}</p>
        <h1>{card.pageTitle}.</h1>
        <p className="lede">
          Save the five headlines or send the image in a group chat. Reading them stays free.
        </p>
        {card.fallback ? <p>That date isn&apos;t in the archive, so this is today&apos;s card.</p> : null}
        <p className="byline" style={{ marginTop: 14 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <figure className="top5-card-shot">
          {/* The card is a generated PNG. The optimizer would recompress it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={card.imagePath} alt={card.alt} width={TOP5_CARD_WIDTH} height={TOP5_CARD_HEIGHT} />
          <figcaption>{card.dateLabel}</figcaption>
        </figure>
        <Top5CardActions
          title={card.pageTitle}
          blurb={card.blurb}
          shareUrl={card.shareUrl}
          imagePath={card.imagePath}
          filename={card.filename}
          whatsAppUrl={card.whatsAppUrl}
        />
        <ol className="top5-card-list">
          {card.stories.map((story, index) => (
            <li key={story.slug}>
              <Link href={`/story/${story.slug}`}>
                {index + 1}. {story.title}
              </Link>
              <span>{largePrintPlace(story)}</span>
            </li>
          ))}
        </ol>
        <p className="link-pills">
          <Link href="/">Read them on the homepage</Link>
          <Link href="/subscribe">Get the Top 5 by email</Link>
        </p>
      </div>
      <EmailSignup />
    </div>
  );
}
