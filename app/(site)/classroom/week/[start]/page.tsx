import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailSignup } from "@/components/email-signup";
import { JsonLd } from "@/components/json-ld";
import { OlderWeekBanner } from "@/components/older-week-banner";
import { StoryImage } from "@/components/story-image";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { getCategory } from "@/lib/categories";
import {
  CLASSROOM_INDEX_PATH,
  packQuestions,
  packVocabulary,
  packsToPrerender,
  whereInTheWorld,
  type ClassroomPack,
} from "@/lib/classroom-pack";
import { formatStoryDate } from "@/lib/format";
import { KUDOS_PATH } from "@/lib/kudos";

import { LARGE_PRINT_PATH } from "@/lib/large-print";
import { PinterestSave } from "@/components/pinterest-save";
import { openGraphImage } from "@/lib/feed-image";
import { applyPinMeta, classroomPinByStart, pinterestSaveHref } from "@/lib/pins";
import { classroomJsonLd, listingMeta } from "@/lib/seo";
import type { Story } from "@/lib/stories";
import { ambassadorReportHref, AMBASSADORS_PATH } from "@/lib/ambassador-tip";
import { COACHES_INDEX_PATH } from "@/lib/coaches-pack";

import { homeschoolByStart } from "@/lib/homeschool";
import { wordSearchByStart } from "@/lib/word-search";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ start: string }> };

export function generateStaticParams() {
  return packsToPrerender().map((pack) => ({ start: pack.start }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { start } = await params;
  const pack = packsToPrerender().find((item) => item.start === start);
  const pin = classroomPinByStart(start);
  if (!pack || !pin) return {};
  const image = openGraphImage(pack);
  return applyPinMeta(
    listingMeta({
      title: pack.title,
      description: pack.description,
      base: pack.path,
      page: 1,
      total: 1,
      image,
    }),
    pin,
    [image],
  );
}

function PackNav({ previous, next }: { previous?: ClassroomPack<Story>; next?: ClassroomPack<Story> }) {
  return (
    <nav className="pager no-print" aria-label="Classroom packs">
      {previous ? <Link href={previous.path}>Previous week</Link> : <span className="muted">Previous week</span>}
      <Link href={CLASSROOM_INDEX_PATH}>All weeks</Link>
      {next ? <Link href={next.path}>Next week</Link> : <span className="muted">Next week</span>}
    </nav>
  );
}

export default async function ClassroomPackPage({ params }: Props) {
  const { start } = await params;
  const packs = packsToPrerender();
  const index = packs.findIndex((pack) => pack.start === start);
  if (index < 0) notFound();
  const pack = packs[index];
  const pin = classroomPinByStart(pack.start);
  const latest = packs[packs.length - 1];
  const previous = index > 0 ? packs[index - 1] : undefined;
  const next = index < packs.length - 1 ? packs[index + 1] : undefined;

  return (
    <div className="page-block">
      <JsonLd
        data={classroomJsonLd({
          name: pack.title,
          description: pack.description,
          path: pack.path,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Good News Friday", path: CLASSROOM_INDEX_PATH },
            { name: pack.rangeLabel, path: pack.path },
          ],
          resources: pack.stories.map((story) => ({ name: story.title, path: `/story/${story.slug}` })),
          learningResourceType: "lesson plan",
          timeRequired: "PT15M",
        })}
      />
      <article className="wrap page-hero print-sheet pack">
        <p className="crumbs no-print">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <span aria-hidden="true">/</span>
          <span>{pack.rangeLabel}</span>
        </p>
        {pack.start !== latest.start ? <OlderWeekBanner noun="pack" start={pack.start} href={latest.path} /> : null}
        <p className="kicker">{pack.inProgress ? "Good News Friday · So far" : "Good News Friday"}</p>
        <h1>{pack.heading}</h1>
        <p className="lede">{pack.intro}</p>
        <p className="byline">
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
          {" · "}
          Week of {pack.rangeLabel}
          {" · "}
          For Friday, {pack.fridayLabel}
        </p>
        <p className="link-pills no-print">
          {homeschoolByStart(pack.start) ? <Link href={`/homeschool/week/${pack.start}`}>Homeschool pack for this week</Link> : null}
          {wordSearchByStart(pack.start) ? <Link href={`/word-search/${pack.start}`}>Word search for this week</Link> : null}
          <Link href="/kids">Classroom stories</Link>
        </p>
        <div className="pack-actions no-print">
          <PrintButton label="Print this pack" pdfLabel="Download PDF" />
          {pin ? <PinterestSave href={pinterestSaveHref(pin)} /> : null}
          <Link href={LARGE_PRINT_PATH}>Large-print edition</Link>
          <p className="hint" id="pdf-hint">
            Download PDF opens the print dialog. Choose Save as PDF. Nothing is sent to a print service.
          </p>
        </div>
        <section className="pack-teacher" aria-labelledby="teacher-note">
          <h2 id="teacher-note">Teacher note</h2>
          <p>{pack.teacherNote}</p>
          <p className="no-print">
            <Link href={KUDOS_PATH}>Good News Kudos cards</Link> are a thank-you a class can make for a helper in a story, or for someone who helps in your own community.
          </p>

          <p className="teacher-note no-print">
            <Link href={COACHES_INDEX_PATH}>Good news for coaches and youth sports</Link>
          </p>
          {pack.readyCount > pack.stories.length ? (
            <p className="teacher-note no-print">
              <Link href="/kids">More classroom stories are in the kids section.</Link>
            </p>
          ) : null}
        </section>
        <section className="pack-contents" aria-labelledby="in-this-pack">
          <h2 id="in-this-pack">In this pack</h2>
          <ol className="questions">
            {pack.stories.map((story) => (
              <li key={story.slug}>
                <a href={`#story-${story.slug}`}>{story.title}</a>
                <span className="where-inline"> · {whereInTheWorld(story)}</span>
              </li>
            ))}
          </ol>
        </section>
        {pack.stories.map((story, storyIndex) => {
          const vocab = packVocabulary(story);
          const questions = packQuestions(story);
          const category = getCategory(story.category);
          return (
            <section className="pack-story" id={`story-${story.slug}`} key={story.slug} aria-labelledby={`story-title-${story.slug}`}>
              <p className="kicker">
                {category?.label ?? story.category}
                <span className="dot" />
                Story {storyIndex + 1} of {pack.stories.length}
              </p>
              <h2 id={`story-title-${story.slug}`}>{story.title}</h2>
              <p className="where">
                <svg className="ico" aria-hidden="true">
                  <use href="#i-pin" />
                </svg>
                Where in the world: {whereInTheWorld(story)}
              </p>
              <p className="teacher-note">{formatStoryDate(story.date)}</p>
              <figure className="print-figure">
                <StoryImage
                  src={story.image}
                  alt={story.imageAlt}
                  sizes="(max-width: 700px) 100vw, 720px"
                  priority={storyIndex === 0}
                  treatment={story.imageTreatment}
                />
                <figcaption className="caption">{story.imageCaption}</figcaption>
              </figure>
              {story.kidSummary ? (
                <>
                  <h3>Read aloud</h3>
                  <p className="teacher-note">Ages 6 to 11. An adult reads this.</p>
                  <p className="read-aloud">{story.kidSummary}</p>
                </>
              ) : null}
              {vocab ? (
                <div className="vocab">
                  <h3>Vocabulary</h3>
                  <p>
                    <strong>{vocab.word}.</strong> {vocab.definition}
                  </p>
                </div>
              ) : null}
              {questions.length ? (
                <>
                  <h3>Discussion</h3>
                  <ol className="questions">
                    {questions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ol>
                </>
              ) : null}
              <p className="print-source">
                Source: <a href={story.sourceUrl}>{story.sourceName}</a>
                {" · "}
                <a href={`${siteConfig.url}/story/${story.slug}`}>Full story</a>
              </p>
              {(story.kidQuestions?.length ?? 0) > questions.length ? (
                <p className="teacher-note no-print">
                  <Link href={`/story/${story.slug}#classroom`}>One more question is on the full story.</Link>
                </p>
              ) : null}
            </section>
          );
        })}
        <section className="pack-challenge" aria-labelledby="kindness-challenge">
          <h2 id="kindness-challenge">Kindness Challenge</h2>
          <p>{pack.challenge}</p>
          <p>
            <Link href={AMBASSADORS_PATH}>Kindness Ambassadors</Link>
            {" · "}
            <Link href={ambassadorReportHref()}>Ambassador classes: tell us how it went</Link>
            {" · "}
            <Link href="/teens">Good News for Teens</Link>
          </p>
          <p className="print-source">
            {siteConfig.name} · Good News Friday · {pack.rangeLabel}
          </p>
        </section>
        <PackNav previous={previous} next={next} />
      </article>
      <section className="page-block no-print" id="teachers" style={{ paddingBottom: 0 }}>
        <div className="wrap prose-page">
          <h2>Teacher email</h2>
          <p>
            This list is for adults and educators. It sends a classroom note to your own email. Do not enter a student&apos;s address. We do not ask for a child&apos;s name, age, or school.
          </p>
          <EmailSignup variant="inline" interest="teachers" id="friday-pack-teachers" />
        </div>
      </section>
    </div>
  );
}
