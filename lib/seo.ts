import type { Metadata } from "next";
import { SQUARE_LOGO } from "./brand";
import { getCategory } from "./categories";
import { getCountry } from "./countries";
import { storyFeedImage } from "./feed-image";
import { hreflangAlternates } from "./i18n";
import { pageCount, pagePath } from "./paging";
import { getStateByCode } from "./states";
import { compareStories, getPublishedStories, type Story } from "./stories";
import { ownerPlace, siteConfig, socialLinks } from "@/site.config";

/** About 3:00 a.m. Mountain Daylight Time, when the morning edition goes out. */
export function publishedIso(date: string): string {
  return `${date}T09:00:00.000Z`;
}

/**
 * Stories filed on the same calendar day share one edition time.
 * The batch is staggered by one second so two items never share atom:updated.
 * A correction has no clock time in the file, so dateModified is 12 hours later.
 * A follow-up dated after the story uses 09:00 UTC on that date.
 * A follow-up on the story's own date also has no clock, so it uses the same 12-hour offset.
 */
export function storyPublishedIso(story: Pick<Story, "date" | "slug">): string {
  const base = Date.parse(publishedIso(story.date));
  return new Date(base + editionIndex(story.slug) * 1000).toISOString();
}

/** Instant for one follow-up. Later calendar days win over a same-day correction offset. */
export function followUpInstant(story: Pick<Story, "date" | "slug">, updateDate: string): string {
  const published = Date.parse(storyPublishedIso(story));
  const stamp = Date.parse(publishedIso(updateDate));
  if (Number.isNaN(stamp)) return new Date(published).toISOString();
  const at = stamp <= published ? published + 12 * 60 * 60 * 1000 : stamp;
  return new Date(at).toISOString();
}

export function storyModifiedIso(
  story: Pick<Story, "date" | "slug" | "correction"> & { updates?: { date: string }[] },
  options?: { followUps?: boolean },
): string {
  const published = Date.parse(storyPublishedIso(story));
  let modified = story.correction ? published + 12 * 60 * 60 * 1000 : published;
  if (options?.followUps !== false) {
    for (const update of story.updates ?? []) {
      const at = Date.parse(followUpInstant(story, update.date));
      if (at > modified) modified = at;
    }
  }
  return new Date(modified).toISOString();
}

let editionStories: Story[] | undefined;
let editionIndexes: Map<string, number> | undefined;

function editionIndex(slug: string): number {
  const stories = getPublishedStories();
  if (stories !== editionStories || !editionIndexes) {
    const map = new Map<string, number>();
    const groups = new Map<string, Story[]>();
    for (const story of stories) {
      const list = groups.get(story.date);
      if (list) list.push(story);
      else groups.set(story.date, [story]);
    }
    for (const list of groups.values()) {
      list.sort(compareStories);
      list.forEach((story, index) => map.set(story.slug, index));
    }
    editionStories = stories;
    editionIndexes = map;
  }
  return editionIndexes.get(slug) ?? 0;
}

export function isWithinHours(date: string, hours: number, now = Date.now()): boolean {
  const published = Date.parse(publishedIso(date));
  if (Number.isNaN(published)) return false;
  const age = now - published;
  return age >= 0 && age <= hours * 60 * 60 * 1000;
}

export function absoluteUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === "/") return siteConfig.url;
  return `${siteConfig.url}${normalized}`;
}

export const PUBLISHER_LOGO = {
  path: "/publisher-logo.png",
  width: 600,
  height: 60,
} as const;

const feedTypes = {
  "application/rss+xml": "/rss.xml",
  "application/atom+xml": "/atom.xml",
} as const;

/**
 * Canonical, hreflang, and feed links.
 * Setting canonical alone would drop the layout feed tags.
 * `feedPath` points a section at its own RSS file.
 */
export function pageAlternates(
  path: string,
  feedPath?: string,
  languages?: Record<string, string>,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: path === "" ? "/" : path,
    languages: languages ?? hreflangAlternates(path),
    types: feedPath
      ? { "application/rss+xml": feedPath, "application/atom+xml": "/atom.xml" }
      : feedTypes,
  };
}

export function xHandle(): string {
  return `@${siteConfig.social.x}`;
}

export function listingMeta(options: {
  title: string;
  description: string;
  base: string;
  page: number;
  total: number;
  feedPath?: string;
  /** When set, replaces the default hreflang map. Used to pair a week with its Spanish edition. */
  languages?: Record<string, string>;
  image?: { url: string; alt: string; width?: number; height?: number; type?: "image/jpeg" | "image/webp" };
}): Metadata {
  const path = pagePath(options.base, options.page);
  const pages = pageCount(options.total);
  const title = options.page > 1 ? `${options.title} (page ${options.page})` : options.title;
  const pagination: { previous?: string; next?: string } = {};
  if (options.page > 1) pagination.previous = pagePath(options.base, options.page - 1);
  if (options.page < pages) pagination.next = pagePath(options.base, options.page + 1);
  // The sitemap lists page 1 of each archive. Later pages stay followable
  // so crawlers can reach every story, and they are noindex so they are
  // not treated as extra copies of the same collection.
  const robots = options.page > 1 ? { index: false as const, follow: true as const } : undefined;
  return {
    title,
    description: options.description,
    alternates: pageAlternates(path, options.feedPath, options.languages),
    ...(robots ? { robots } : {}),
    ...(pagination.previous || pagination.next ? { pagination } : {}),
    ...(options.image
      ? {
          openGraph: {
            url: path,
            title,
            description: options.description,
            images: [
              {
                url: options.image.url,
                alt: options.image.alt,
                type: options.image.type ?? "image/webp",
                ...(options.image.width && options.image.height
                  ? { width: options.image.width, height: options.image.height }
                  : {}),
              },
            ],
          },
          twitter: {
            card: "summary_large_image" as const,
            site: xHandle(),
            title,
            description: options.description,
            images: [options.image.url],
          },
        }
      : {}),
  };
}

type Crumb = { name: string; path: string };

function ownerAddress() {
  const place = ownerPlace();
  if (!place) return undefined;
  return {
    "@type": "PostalAddress" as const,
    addressLocality: place.city,
    addressRegion: place.state,
  };
}

/** SBBnet, Inc. News apps read this as the publication's parent organization. */
function ownerOrganization(withId: boolean) {
  const address = ownerAddress();
  return {
    "@type": "Organization" as const,
    ...(withId ? { "@id": `${siteConfig.url}/#owner` } : {}),
    name: siteConfig.owner.name,
    email: siteConfig.contactEmail,
    ...(address ? { address } : {}),
  };
}

function breadcrumbNode(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function siteGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsMediaOrganization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
        email: siteConfig.contactEmail,
        logo: [
          {
            "@type": "ImageObject",
            url: absoluteUrl(SQUARE_LOGO.path),
            width: SQUARE_LOGO.width,
            height: SQUARE_LOGO.height,
          },
          {
            "@type": "ImageObject",
            url: absoluteUrl(PUBLISHER_LOGO.path),
            width: PUBLISHER_LOGO.width,
            height: PUBLISHER_LOGO.height,
          },
        ],
        sameAs: socialLinks().map((social) => social.href),
        parentOrganization: { "@id": `${siteConfig.url}/#owner` },
        publishingPrinciples: absoluteUrl("/editorial-standards"),
        correctionsPolicy: absoluteUrl("/corrections"),
        actionableFeedbackPolicy: absoluteUrl("/contact"),
        masthead: absoluteUrl("/about#masthead"),
        ownershipFundingInfo: absoluteUrl("/about#funding"),
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "editorial",
          email: siteConfig.contactEmail,
          url: absoluteUrl("/contact"),
        },
      },
      ownerOrganization(true),
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#editorial-team`,
        name: siteConfig.editor.name,
        description: siteConfig.editor.blurb,
        url: absoluteUrl("/about#masthead"),
        parentOrganization: { "@id": `${siteConfig.url}/#organization` },
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: siteConfig.name,
        url: siteConfig.url,
        description: siteConfig.description,
        inLanguage: "en-US",
        publisher: { "@id": `${siteConfig.url}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function storyJsonLd(story: Story) {
  const category = getCategory(story.category);
  const state = getStateByCode(story.state);
  const country = getCountry(story.country);
  const url = absoluteUrl(`/story/${story.slug}`);
  const served = storyFeedImage(story.image);
  const image = absoluteUrl(served.path);
  const published = storyPublishedIso(story);
  const modified = storyModifiedIso(story);
  const crumbs: Crumb[] = [{ name: "Today", path: "/" }];
  if (category) crumbs.push({ name: category.label, path: `/category/${category.slug}` });
  if (story.country !== "US" && country) crumbs.push({ name: country.name, path: `/country/${country.slug}` });
  else if (state) crumbs.push({ name: state.name, path: `/state/${state.slug}` });
  crumbs.push({ name: story.title, path: `/story/${story.slug}` });
  const placeName = story.country === "US" && state ? `${story.city}, ${state.name}` : `${story.city}, ${country?.name ?? story.country}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        "@id": `${url}#article`,
        headline: story.title,
        description: story.dek,
        image: [
          served.width > 0
            ? { "@type": "ImageObject", url: image, width: served.width, height: served.height }
            : image,
        ],
        thumbnailUrl: image,
        datePublished: published,
        // Newest follow-up when the story has one; otherwise the publish time, or 12 hours later when a correction is on file.
        dateModified: modified,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        articleSection: category?.label,
        keywords: [story.country === "US" ? state?.name : country?.name, story.city, category?.label].filter(Boolean).join(", "),
        contentLocation: {
          "@type": "Place",
          name: placeName,
          address: {
            "@type": "PostalAddress",
            addressLocality: story.city,
            ...(state ? { addressRegion: state.code } : {}),
            addressCountry: story.country,
          },
        },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          description: siteConfig.editor.blurb,
          url: absoluteUrl("/about#masthead"),
        },
        publisher: {
          "@type": "NewsMediaOrganization",
          name: siteConfig.name,
          url: siteConfig.url,
          email: siteConfig.contactEmail,
          logo: {
            "@type": "ImageObject",
            url: absoluteUrl(PUBLISHER_LOGO.path),
            width: PUBLISHER_LOGO.width,
            height: PUBLISHER_LOGO.height,
          },
          parentOrganization: ownerOrganization(false),
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        citation: story.sourceUrl,
        isBasedOn: story.sourceUrl,
      },
      breadcrumbNode(crumbs),
    ],
  };
}

const CLASSROOM_LEVEL = "Ages 6–11 (grades 1–6)";

/** Collection page that is also a free classroom resource. */
export function classroomJsonLd(options: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
  resources: { name: string; path: string }[];
  learningResourceType: "lesson plan" | "collection of lesson plans" | "activity" | "collection of activities";
  /** Overrides the child resource type. Story links stay reading passages. */
  itemLearningResourceType?: string;
  /** How many list entries to emit. Defaults to 40 so a long archive stays compact. */
  listLimit?: number;
  timeRequired?: string;
  /** Defaults to teachers, which is the classroom pack. */
  audienceRoles?: readonly ("teacher" | "parent")[];
  /** Defaults to the classroom ages. Coach packs pass their own level. */
  educationalLevel?: string;
  /** Defaults to teacher. Coach packs pass coach. */
  educationalRole?: string;
}) {
  const itemType =
    options.itemLearningResourceType ??
    (options.learningResourceType === "lesson plan"
      ? "reading passage"
      : options.learningResourceType === "collection of lesson plans"
        ? "lesson plan"
        : options.learningResourceType === "activity"
          ? "worksheet"
          : "activity");
  const level = options.educationalLevel ?? CLASSROOM_LEVEL;
  const roles = options.educationalRole
    ? [options.educationalRole]
    : options.audienceRoles?.length
      ? options.audienceRoles
      : ["teacher"];
  const audience =
    roles.length === 1
      ? { "@type": "EducationalAudience" as const, educationalRole: roles[0] }
      : roles.map((educationalRole) => ({ "@type": "EducationalAudience" as const, educationalRole }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["CollectionPage", "LearningResource"],
        "@id": `${absoluteUrl(options.path)}#resource`,
        name: options.name,
        description: options.description,
        url: absoluteUrl(options.path),
        inLanguage: "en-US",
        isAccessibleForFree: true,
        educationalLevel: level,
        learningResourceType: options.learningResourceType,
        ...(options.timeRequired ? { timeRequired: options.timeRequired } : {}),
        audience,
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: options.resources.length,
          itemListElement: options.resources.slice(0, options.listLimit ?? 40).map((resource, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "LearningResource",
              name: resource.name,
              url: absoluteUrl(resource.path),
              educationalLevel: level,
              learningResourceType: itemType,
              isAccessibleForFree: true,
            },
          })),
        },
      },
      breadcrumbNode(options.crumbs),
    ],
  };
}

/** A single informational page, such as service hours or the wire terms. */
export function webPageJsonLd(options: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
}) {
  const url = absoluteUrl(options.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        name: options.name,
        description: options.description,
        url,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        inLanguage: "en-US",
      },
      breadcrumbNode(options.crumbs),
    ],
  };
}

export function faithJsonLd(options: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
  items: { name: string; path: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["CollectionPage", "CreativeWork"],
        "@id": `${absoluteUrl(options.path)}#bulletin`,
        name: options.name,
        description: options.description,
        url: absoluteUrl(options.path),
        inLanguage: "en-US",
        isAccessibleForFree: true,
        audience: {
          "@type": "Audience",
          audienceType: "Newsletter editors and small-group leaders",
        },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: options.items.length,
          itemListElement: options.items.slice(0, 40).map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            url: absoluteUrl(item.path),
          })),
        },
      },
      breadcrumbNode(options.crumbs),
    ],
  };
}

/** A page that helps a reader share the free newsletter from their own device. */
export function giftJsonLd(options: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(options.path)}#webpage`,
        name: options.name,
        description: options.description,
        url: absoluteUrl(options.path),
        inLanguage: "en-US",
        isAccessibleForFree: true,
        publisher: { "@id": `${siteConfig.url}/#organization` },
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
      },
      breadcrumbNode([
        { name: "Today", path: "/" },
        { name: options.name, path: options.path },
      ]),
    ],
  };
}



export function listingJsonLd(options: {
  name: string;
  description: string;
  path: string;
  crumbs: Crumb[];
  stories: Pick<Story, "slug" | "title">[];
  /** When set, the list is these pages instead of stories. Used by the week index. */
  items?: { name: string; path: string }[];
  /** How many list entries to emit. Defaults to 40 so a long archive stays compact. */
  listLimit?: number;
}) {
  const entries = options.items
    ? options.items.map((item) => ({ name: item.name, url: absoluteUrl(item.path) }))
    : options.stories.map((story) => ({ name: story.title, url: absoluteUrl(`/story/${story.slug}`) }));
  const listed = entries.slice(0, options.listLimit ?? 40);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: options.name,
        description: options.description,
        url: absoluteUrl(options.path),
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: entries.length,
          itemListElement: listed.map((entry, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: entry.name,
            url: entry.url,
          })),
        },
      },
      breadcrumbNode(options.crumbs),
    ],
  };
}

/** Landing page that is both a web page and a list of the current stories. */
export function newsBreakJsonLd(options: {
  name: string;
  description: string;
  path: string;
  stories: Pick<Story, "slug" | "title">[];
  image?: string;
}) {
  const url = absoluteUrl(options.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebPage", "CollectionPage"],
        "@id": `${url}#webpage`,
        name: options.name,
        description: options.description,
        url,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        inLanguage: "en-US",
        ...(options.image
          ? {
              primaryImageOfPage: {
                "@type": "ImageObject",
                url: absoluteUrl(options.image),
              },
            }
          : {}),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: options.stories.length,
          itemListElement: options.stories.map((story, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: story.title,
            url: absoluteUrl(`/story/${story.slug}`),
          })),
        },
      },
      breadcrumbNode([
        { name: "Today", path: "/" },
        { name: "A news break", path: options.path },
      ]),
    ],
  };
}
