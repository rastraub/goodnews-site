/** Surfaces that can show a date-windowed callout. */
export const HUB_SURFACES = ["home", "kids", "world", "classroom"] as const;

export type HubSurface = (typeof HUB_SURFACES)[number];

export const HUB_TIME_ZONES = ["America/Denver", "America/New_York"] as const;

export type HubTimeZone = (typeof HUB_TIME_ZONES)[number];

export type HubChangeFrequency = "daily" | "weekly" | "monthly" | "yearly";

/**
 * One date-windowed callout. Dates are calendar days.
 * `recurring` windows are MM-DD and repeat every year. Dated windows are YYYY-MM-DD.
 * The clock defaults to America/Denver. A few hubs that already shipped on the
 * New York edition clock keep that zone so the banner does not move by two hours.
 */
export type SeasonalHubCallout = {
  start: string;
  end: string;
  recurring?: boolean;
  timeZone?: HubTimeZone;
  surfaces: readonly HubSurface[];
  text: string;
  /** Higher wins. Ties break toward the nearest event date, then slug. */
  priority: number;
  /**
   * `exclusive` hubs share the single homepage banner slot that is already live.
   * `alongside` hubs can sit with that winner. A surface still shows at most 2.
   * Omitted on home means exclusive when `bannerId` is set, otherwise alongside.
   */
  placement?: "exclusive" | "alongside";
  /**
   * Set when an existing component already renders this callout.
   * The generic callout list skips it so the markup does not appear twice.
   */
  bannerId?: string;
  /** On this MM-DD, ranking uses this priority instead of `priority`. */
  priorityOnMonthDay?: { monthDay: string; priority: number };
};

export type SeasonalHubSitemap = {
  changeFrequency: HubChangeFrequency;
  priority: number;
  /**
   * Advent also publishes the print page and each open door.
   * The index path uses this hub's changeFrequency and priority.
   * The extra paths stay weekly at 0.5, matching the sitemap those doors already have.
   */
  extras?: "advent-doors";
};

export type SeasonalHubAudit = {
  kind: string;
  schema: "listing" | "entity";
  file: string;
  sourceFile: string;
};

/**
 * One seasonal or event hub. Adding a hub is a new file in `entries/` plus the page.
 * Shared files read this list. They do not grow a hand-written array.
 */
export type SeasonalHub = {
  slug: string;
  path: string;
  title: string;
  description: string;
  /** YYYY-MM-DD. The observance this edition is about. */
  eventDate: string;
  callout?: SeasonalHubCallout;
  /**
   * Omit when another module already owns sitemap rows, such as Year in Review,
   * whose indexability turns on at a publish date.
   */
  sitemap?: SeasonalHubSitemap;
  /** Defaults to true when `sitemap` is set. Set false to keep a path out of IndexNow. */
  indexNow?: boolean;
  /** When true, llms.txt links this hub. `llmsSection` defaults to "latest". */
  llms: boolean;
  llmsSection?: "latest" | "classroom";
  /** Link text in llms.txt. Defaults to `title`. */
  llmsTitle?: string;
  /** Optional static Open Graph image. Dynamic story images stay on the page. */
  ogImage?: string;
  /** When set, the footer appends this link. Hubs already in the footer omit it. */
  footerLabel?: string;
  /** When set, the header shows this link while the callout window is open. */
  navLabel?: string;
  /** Calendar observances link this hub by `id`. */
  calendar?: { id: string; label: string };
  /** When set, the SEO audit treats the page as an indexable route. */
  audit?: SeasonalHubAudit;
};
