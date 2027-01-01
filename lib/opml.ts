/**
 * OPML 2.0 subscription lists for the public RSS and Atom feeds.
 * JSON Feed URLs stay off these files: most readers import XML outlines only.
 */
import { feedCatalog, escapeXml, type FeedLink } from "./feed";
import { absoluteUrl } from "./seo";
import { getStateBySlug, type StateInfo } from "./states";
import { siteConfig } from "@/site.config";

export const OPML_PATH = "/feeds.opml";
export const OPML_CONTENT_TYPE = "text/x-opml; charset=utf-8";

export function stateOpmlPath(slug: string): string {
  return `/feeds/${slug}.opml`;
}

function isXmlFeed(path: string): boolean {
  return !path.endsWith(".json");
}

function htmlPathForFeed(path: string): string {
  if (path === "/rss.xml" || path === "/atom.xml" || path === "/smartnews.xml") return "/";
  if (path === "/briefing/feed.xml") return "/briefing";
  if (path === "/wire/feed.xml" || path === "/wire/kids/feed.xml") return "/wire";
  if (path.startsWith("/wire/") && path.endsWith("/feed.xml")) {
    const slug = path.slice("/wire/".length, -"/feed.xml".length);
    return getStateBySlug(slug) ? `/state/${slug}` : "/wire";
  }
  if (path.endsWith("/rss.xml")) return path.slice(0, -"/rss.xml".length) || "/";
  return "/feeds";
}

function feedType(path: string): "rss" | "atom" {
  return path === "/atom.xml" ? "atom" : "rss";
}

function outlineXml(feed: FeedLink, indent: string): string {
  const xmlUrl = absoluteUrl(feed.path);
  const htmlUrl = absoluteUrl(htmlPathForFeed(feed.path));
  const title = escapeXml(feed.title);
  return `${indent}<outline type="${feedType(feed.path)}" text="${title}" title="${title}" xmlUrl="${escapeXml(xmlUrl)}" htmlUrl="${escapeXml(htmlUrl)}" />`;
}

function folderXml(heading: string, feeds: FeedLink[]): string {
  const title = escapeXml(heading);
  const children = feeds.map((feed) => outlineXml(feed, "    ")).join("\n");
  return `  <outline text="${title}" title="${title}">\n${children}\n  </outline>`;
}

function renderOpmlDocument(title: string, body: string): string {
  const created = new Date().toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>${escapeXml(title)}</title>
    <dateCreated>${escapeXml(created)}</dateCreated>
    <ownerName>${escapeXml(siteConfig.editor.name)}</ownerName>
    <ownerEmail>${escapeXml(siteConfig.contactEmail)}</ownerEmail>
    <docs>http://opml.org/spec2.opml</docs>
  </head>
  <body>
${body}
  </body>
</opml>
`;
}

/** Every catalog XML feed, grouped the same way as /feeds. */
export function catalogOpmlGroups(): { heading: string; feeds: FeedLink[] }[] {
  return feedCatalog()
    .map((group) => ({
      heading: group.heading,
      feeds: group.feeds.filter((feed) => isXmlFeed(feed.path)),
    }))
    .filter((group) => group.feeds.length > 0);
}

export function renderCatalogOpml(): string {
  const body = catalogOpmlGroups()
    .map((group) => folderXml(group.heading, group.feeds))
    .join("\n");
  return renderOpmlDocument(`${siteConfig.name} feeds`, body);
}

/** Main RSS, Atom, and one state's RSS. Unknown slugs return undefined. */
export function renderStateOpml(slug: string): string | undefined {
  const state = getStateBySlug(slug);
  if (!state) return undefined;
  return renderOpmlDocument(`${siteConfig.name}: ${state.name}`, folderXml(state.name, stateOpmlFeeds(state)));
}

export function stateOpmlFeeds(state: StateInfo): FeedLink[] {
  return [
    { title: "Latest stories", path: "/rss.xml", blurb: "The main RSS feed." },
    { title: "Atom", path: "/atom.xml", blurb: "The same latest stories, as Atom." },
    { title: state.name, path: `/state/${state.slug}/rss.xml`, blurb: `Stories from ${state.name}.` },
  ];
}

export function parseStateOpmlBundle(bundle: string): string | undefined {
  if (!bundle.endsWith(".opml")) return undefined;
  const slug = bundle.slice(0, -".opml".length);
  return getStateBySlug(slug)?.slug;
}
