import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyLink } from "@/components/copy-link";
import { JsonLd } from "@/components/json-ld";
import { formatLongDate, formatStoryDate } from "@/lib/format";
import { pageAlternates } from "@/lib/seo";
import {
  formatYearNumber,
  getYearNumbersSheet,
  YEAR_NUMBERS_YEAR,
  yearNumbersCitation,
  yearNumbersDescription,
  yearNumbersJsonLd,
  yearNumbersPath,
  yearNumbersTitle,
} from "@/lib/year-numbers";
import {
  isYearInReviewEdition,
  YEAR_IN_REVIEW_EDITIONS,
  YEAR_IN_REVIEW_INDEX_PATH,
  yearInReviewEdition,
  yearInReviewIndexable,
  yearInReviewPath,
  yearInReviewRobots,
} from "@/lib/year-in-review";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

type Params = { year: string };

function unitHeading(unit: string): string {
  return unit.charAt(0).toUpperCase() + unit.slice(1);
}

export function generateStaticParams() {
  return YEAR_IN_REVIEW_EDITIONS.filter((edition) => edition.year === YEAR_NUMBERS_YEAR).map((edition) => ({
    year: String(edition.year),
  }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isYearInReviewEdition(year) || year !== YEAR_NUMBERS_YEAR) return { robots: { index: false, follow: false } };
  const title = yearNumbersTitle(year);
  const description = yearNumbersDescription(year);
  const path = yearNumbersPath(year);
  return {
    title,
    description,
    alternates: pageAlternates(path),
    authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
    robots: yearInReviewRobots(year),
    openGraph: {
      url: path,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function YearNumbersPage({ params }: { params: Promise<Params> }) {
  const { year: raw } = await params;
  const year = Number(raw);
  if (!isYearInReviewEdition(year) || year !== YEAR_NUMBERS_YEAR) notFound();
  const edition = yearInReviewEdition(year);
  if (!edition) notFound();

  const sheet = getYearNumbersSheet(year);
  const indexable = yearInReviewIndexable(year);
  const citation = yearNumbersCitation(year);

  return (
    <div className="page-block">
      <JsonLd data={yearNumbersJsonLd(sheet)} />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={YEAR_IN_REVIEW_INDEX_PATH}>Year in Review</Link>
          <span aria-hidden="true">/</span>
          <Link href={yearInReviewPath(year)}>{year}</Link>
          <span aria-hidden="true">/</span>
          <span>By the numbers</span>
        </p>
        <p className="kicker">Good news {year}</p>
        <h1>{yearNumbersTitle(year)}</h1>
        <p className="lede">
          Impact figures copied from the {year} archive, for a year-end story that needs a number and a source.{" "}
          {sheet.entries.length} figures, in {sheet.groups.length} units. Each one is the phrase the story already
          printed, linked back to that story and the original report on its page.
        </p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        {indexable ? null : (
          <p className="yir-note">
            Preview. This page is readable now. Search engines are asked to skip it until {formatLongDate(edition.publishOn)}.
            It stays out of the sitemap until then.
          </p>
        )}
        <p className="link-pills">
          <a href="/year-in-review/2026/numbers.csv">Download CSV</a>
          <a href="#methodology">Methodology</a>
          <a href="#cite">Cite this</a>
          <Link href={yearInReviewPath(year)}>Year in Review {year}</Link>
          {sheet.groups.map((group) => (
            <a key={group.id} href={`#${group.id}`}>
              {unitHeading(group.unit)}
            </a>
          ))}
        </p>
      </div>

      <div className="wrap" style={{ paddingTop: 8 }}>
        <dl className="yir-numbers numbers-totals">
          {sheet.groups.map((group) =>
            group.total ? (
              <div key={group.unit}>
                <dt>
                  <a href={`#${group.id}`}>{unitHeading(group.unit)}</a>
                </dt>
                <dd className="numbers-total">{group.total.label}</dd>
              </div>
            ) : null,
          )}
        </dl>

        {sheet.groups.map((group) => (
          <section key={group.unit} id={group.id} aria-labelledby={`${group.id}-heading`} style={{ marginTop: 56 }}>
            <h2 id={`${group.id}-heading`}>{unitHeading(group.unit)}</h2>
            {group.total ? <p className="lede">{group.total.label}.</p> : null}
            <ul className="announce-list">
              {group.facts.map((fact) => (
                <li key={`${fact.slug}-${fact.unit}-${fact.phrase}`} className="numbers-fact">
                  <Link href={`/story/${fact.slug}`}>
                    <strong>
                      {formatYearNumber(fact.unit, fact.number)} {fact.unit === "dollars raised" ? "raised" : fact.unit}
                    </strong>
                    <span>
                      {fact.place} · {formatStoryDate(fact.date)}
                    </span>
                  </Link>
                  <q>{fact.phrase}</q>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="methodology" aria-labelledby="method-heading" style={{ marginTop: 56 }}>
          <h2 id="method-heading">Methodology</h2>
          <p>What counts is a number a {year} story states in digits, in a short phrase copied from that story.</p>
          <ul>
            <li>The phrase is taken from the story&apos;s headline, deck, body, or classroom summary. It is not rewritten.</li>
            <li>The number in the sheet is a number that appears in that phrase. Counts written as words are left off.</li>
            <li>
              Phrases that say about, nearly, almost, roughly, or up to are left off. A phrase that says more than is kept,
              and the sheet uses the number it states.
            </li>
            <li>The original report is the one linked on the story page. This sheet does not replace that source.</li>
            <li>
              A total is shown only when every figure in that group uses the same unit. The label is{" "}
              <q>at least N across X stories</q>. X is the number of stories, so two figures from one story count as one
              story. Different units are never added together.
            </li>
            <li>
              A figure may be one rescue, one drive, or a program total the story itself states. The sheet does not
              annualize those figures and does not guess at stories that did not print a number.
            </li>
            <li>This is not a complete census of good news in {year}. Stories that did not state a clear digit stay off.</li>
            <li>
              Political, use-of-force, and shooting stories stay off, under the same filter as the {year} Year in Review.
            </li>
          </ul>
        </section>

        <section id="cite" aria-labelledby="cite-heading" style={{ marginTop: 56 }}>
          <h2 id="cite-heading">Cite this</h2>
          <blockquote className="cite-box">
            <p>{citation}</p>
          </blockquote>
          <div className="cite-actions">
            <CopyLink value={citation} label="Copy citation" />
            <a className="btn btn-outline" href="/year-in-review/2026/numbers.csv">
              Download CSV
            </a>
          </div>
          <p className="index-note">
            Questions and corrections: <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
