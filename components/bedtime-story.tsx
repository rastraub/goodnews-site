import Link from "next/link";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { EmailSignup } from "@/components/email-signup";
import { ListenControls } from "@/components/listen-controls";
import { StoryImage } from "@/components/story-image";
import {
  BEDTIME_GOODNIGHT,
  BEDTIME_PATH,
  type BedtimeNight,
  bedtimeDateLabel,
  bedtimePageTitle,
  recentBedtimeNights,
} from "@/lib/bedtime";
import { BEDTIME_LISTEN_RATE, bedtimeListenSegments } from "@/lib/listen-text";
import { placeLabel } from "@/lib/present";
import { formatLongDate } from "@/lib/weeks";
import type { Story } from "@/lib/stories";
import { siteConfig } from "@/site.config";

type Props = {
  night: BedtimeNight<Story> | undefined;
  today: string;
  landing: boolean;
  nights: BedtimeNight<Story>[];
};

export function BedtimeStory({ night, today, landing, nights }: Props) {
  const archive = recentBedtimeNights(nights, today);
  const showing = night?.date;

  return (
    <div className="bedtime-page">
      <div className="wrap bedtime">
        <p className="crumbs no-print">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          {landing || !night ? (
            <span>Tonight&apos;s Good News</span>
          ) : (
            <>
              <Link href={BEDTIME_PATH}>Tonight&apos;s Good News</Link>
              <span aria-hidden="true">/</span>
              <span>{formatLongDate(night.date)}</span>
            </>
          )}
        </p>

        {night ? (
          <article className="bedtime-sheet">
            <p className="kicker">Tonight&apos;s Good News</p>
            <h1>{bedtimePageTitle(night.date, landing)}</h1>
            <p className="bedtime-when">{bedtimeDateLabel(night.date)}</p>
            <p className="bedtime-note">A short story for a grown-up to read aloud with a young child.</p>
            {night.story.image ? (
              <figure className="bedtime-photo">
                <StoryImage
                  src={night.story.image}
                  alt={night.story.imageAlt || night.story.title}
                  sizes="(max-width: 760px) 100vw, 720px"
                  priority
                />
              </figure>
            ) : null}
            <h2 id="speak-title">{night.story.title}</h2>
            <p className="bedtime-place">{placeLabel(night.story)}</p>
            <p className="bedtime-read" id="speak-story">
              {night.readAloud}
            </p>
            <aside className="bedtime-question" aria-label="Pillow question">
              <h2>Pillow question</h2>
              <p id="speak-question">{night.question}</p>
            </aside>
            <div className="no-print">
              <ListenControls
                className="listen-bar bedtime-listen"
                label="Read it to me"
                groupLabel="Read tonight's story aloud"
                fixedRate={BEDTIME_LISTEN_RATE}
                segments={bedtimeListenSegments({
                  title: night.story.title,
                  readAloud: night.readAloud,
                  question: night.question,
                  goodnight: BEDTIME_GOODNIGHT,
                })}
              />
              <p className="bedtime-hint">Read aloud in this browser, a little slower than usual.</p>
            </div>
            <p className="bedtime-goodnight" id="speak-goodnight">
              {BEDTIME_GOODNIGHT}
            </p>
            <p className="bedtime-byline">{siteConfig.editor.name}</p>
            <p className="bedtime-source">Source: {night.story.sourceName}.</p>
            <p className="bedtime-actions no-print">
              <Link className="bedtime-grownup" href={`/story/${night.story.slug}`}>
                The full story, for grown-ups
              </Link>
              <PrintButton label="Print this story" />
            </p>
          </article>
        ) : (
          <article className="bedtime-sheet">
            <p className="kicker">Tonight&apos;s Good News</p>
            <h1>Tonight&apos;s Good News</h1>
            <p className="bedtime-note">No bedtime story is ready for this night yet.</p>
          </article>
        )}

        {archive.length ? (
          <nav className="bedtime-archive no-print" aria-label="Recent nights">
            <h2>Recent nights</h2>
            <ul>
              {archive.map((item) => {
                const href = item.date === today ? BEDTIME_PATH : item.path;
                const current = item.date === showing;
                return (
                  <li key={item.date}>
                    <Link href={href} aria-current={current ? "page" : undefined}>
                      <span>{formatLongDate(item.date)}</span>
                      {item.story.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <section className="bedtime-signup no-print" aria-labelledby="bedtime-mail-heading">
          <h2 id="bedtime-mail-heading">A morning note, for grown-ups</h2>
          <p>
            The daily Top 5 is a short email of good news. It is for adults. Do not enter a child&apos;s address.
          </p>
          <EmailSignup variant="inline" id="bedtime-email" />
        </section>
      </div>
    </div>
  );
}
