import Link from "next/link";
import { QrCode } from "@/components/qr-code";
import type { CountdownCard } from "./presenter";

export function CountdownHandout({
  screen,
  year,
  title,
  byline,
  pageUrl,
  subscribeUrl,
  stories,
}: {
  screen: boolean;
  year: number;
  title: string;
  byline: string;
  pageUrl: string;
  subscribeUrl: string;
  stories: (CountdownCard & { oneLiner: string })[];
}) {
  return (
    <article className={screen ? "cd-handout is-screen" : "cd-handout"} aria-label={`${title} handout`}>
      <header className="cd-handout-head">
        <p className="kicker">Classroom handout · {year}</p>
        <h1>{title}</h1>
        <p>
          Ten good-news stories, counted down from 10 to 1. By {byline}. Every story links to its original reporting.
        </p>
      </header>
      <ol className="cd-handout-list">
        {stories.map((story) => (
          <li key={story.slug}>
            <span className="cd-handout-rank">{story.rank}</span>
            <div>
              <h2>
                <Link href={story.href}>{story.title}</Link>
              </h2>
              <p>{story.oneLiner}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="cd-handout-foot">
        <QrCode value={pageUrl} title={`QR code for the ${year} classroom countdown`} />
        <div>
          <p className="cd-parent">
            Parents: the free Daily Top 5 is a short email of verified stories each morning. It is for adults. Sign up at{" "}
            <Link href="/subscribe">{subscribeUrl.replace(/^https:\/\//, "")}</Link>. We do not ask for a child&apos;s name.
          </p>
          <p className="cd-qr-caption">Scan the code to open this countdown.</p>
        </div>
      </div>
    </article>
  );
}
