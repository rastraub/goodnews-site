import type { Metadata } from "next";
import Link from "next/link";
import { CopyLink } from "@/components/copy-link";
import { BRIEFING_PATH } from "@/lib/briefing";
import { feedCatalog, feedlySubscribeUrl, inoreaderSubscribeUrl, newsblurSubscribeUrl } from "@/lib/feed";
import { OPML_PATH, stateOpmlPath } from "@/lib/opml";
import { absoluteUrl, pageAlternates } from "@/lib/seo";
import { STATES } from "@/lib/states";

export const metadata: Metadata = {
  title: "Feeds",
  description: "RSS, Atom, and section feeds. Copy a URL, open it in a reader, or download an OPML file.",
  alternates: pageAlternates("/feeds"),
};

const KEY_FEEDS = [
  { title: "Latest stories", path: "/rss.xml" },
  { title: "Atom", path: "/atom.xml" },
  { title: "World", path: "/world/rss.xml" },
  { title: "For classrooms", path: "/kids/rss.xml" },
] as const;

function ReaderButtons({ url }: { url: string }) {
  return (
    <>
      <a className="btn btn-outline" href={feedlySubscribeUrl(url)} target="_blank" rel="noopener noreferrer">
        Feedly
      </a>
      <a className="btn btn-outline" href={inoreaderSubscribeUrl(url)} target="_blank" rel="noopener noreferrer">
        Inoreader
      </a>
      <a className="btn btn-outline" href={newsblurSubscribeUrl(url)} target="_blank" rel="noopener noreferrer">
        NewsBlur
      </a>
    </>
  );
}

export default function FeedsPage() {
  const groups = feedCatalog();
  const opmlUrl = absoluteUrl(OPML_PATH);
  return (
    <div className="page-block">
      <div className="wrap page-hero">
        <p className="kicker">Subscribe</p>
        <h1>Feeds</h1>
        <p className="lede">
          Copy a feed, or add it to Feedly, Inoreader, or NewsBlur. Each address stays the same when new stories publish. The <Link href="/wire">Good News Wire</Link> is the set made for republishing summaries, with the credit line already in each item. The spoken daily briefing is on the{" "}
          <Link href={BRIEFING_PATH}>briefing page</Link>.
        </p>
      </div>
      <div className="wrap feed-groups">
        <section>
          <h2>Follow in your reader</h2>
          <p className="lede">
            Open a feed in your reader, or download an OPML file and import every feed at once. NetNewsWire and other desktop readers use the same OPML file.
          </p>
          {KEY_FEEDS.map((feed) => {
            const url = absoluteUrl(feed.path);
            return (
              <div className="feed-row" key={feed.path}>
                <div className="name">
                  <a href={url}>{feed.title}</a>
                  <span className="blurb">{url}</span>
                </div>
                <div className="feed-actions">
                  <CopyLink value={url} />
                  <ReaderButtons url={url} />
                </div>
              </div>
            );
          })}
          <div className="feed-row">
            <div className="name">
              <a href={opmlUrl}>All feeds (OPML)</a>
              <span className="blurb">Main, classroom, world, wire, section, and state feeds in one file.</span>
            </div>
            <div className="feed-actions">
              <a className="btn btn-outline" href={OPML_PATH}>
                Download OPML
              </a>
            </div>
          </div>
          <p className="lede">
            A state bundle lists the main feed plus that state. Example:{" "}
            <a href={stateOpmlPath("colorado")}>Colorado OPML</a>.
          </p>
          <ol>
            <li>Download the OPML file.</li>
            <li>In your reader, open Import or Add OPML.</li>
            <li>Choose the file. The reader adds each feed in the list.</li>
          </ol>
          <p className="lede">
            State bundles:{" "}
            {STATES.map((state, index) => (
              <span key={state.slug}>
                {index > 0 ? ", " : ""}
                <a href={stateOpmlPath(state.slug)}>{state.name}</a>
              </span>
            ))}
            .
          </p>
        </section>
        {groups.map((group) => (
          <section key={group.heading}>
            <h2>{group.heading}</h2>
            {group.feeds.map((feed) => {
              const url = absoluteUrl(feed.path);
              return (
                <div className="feed-row" key={feed.path}>
                  <div className="name">
                    <a href={url}>{feed.title}</a>
                    <span className="blurb">{feed.blurb}</span>
                  </div>
                  <div className="feed-actions">
                    <CopyLink value={url} />
                    <ReaderButtons url={url} />
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
