# Seasonal hubs

A seasonal hub is one page (Veterans Day, Advent, a solstice roundup) plus one file in `data/seasonal-hubs/entries/`. Sitemap, IndexNow, `llms.txt`, the SEO audit, the date-windowed callouts, the footer append list, the header append list, and the calendar hub links read that directory. They do not keep a hand-written array of hubs.

`data/seasonal-hubs/load.ts` collects every `entries/*.ts` file. Do not add the new file to an index.

## Add a hub

1. Add the page under `app/(site)/.../page.tsx`. The path you register must be that route.
2. Add `data/seasonal-hubs/entries/<slug>.ts` that exports `hub`.

```ts
import type { SeasonalHub } from "../types";

export const hub: SeasonalHub = {
  slug: "example-day",
  path: "/example-day",
  title: "Example Day",
  description: "One sentence for llms.txt and the audit.",
  eventDate: "2027-03-01",
  callout: {
    start: "2027-02-20",
    end: "2027-03-02",
    timeZone: "America/Denver",
    surfaces: ["home", "kids"],
    text: "Short line shown next to the link.",
    priority: 40,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  footerLabel: "Example Day",
  navLabel: "Example Day",
  calendar: { id: "example-day", label: "Example Day stories" },
  audit: {
    kind: "example-day",
    schema: "listing",
    file: "app/(site)/example-day/page.tsx",
    sourceFile: "app/(site)/example-day/page.tsx",
  },
};
```

`npm run validate-stories` fails if a slug or path is duplicated, the path has no matching `page.tsx`, a date is impossible, or a callout window ends before it starts.

Callout dates are America/Denver calendar days unless `timeZone` is set. Use `YYYY-MM-DD` for one edition. Use `MM-DD` and `recurring: true` when the same month days repeat every year. Windows do not wrap past New Year's Day; a window that crosses the new year uses full dates (`2026-12-30` through `2027-01-02`).

## What the registry already drives

| Consumer | What it reads |
| --- | --- |
| `app/sitemap.ts` | `sitemap` on each hub. Advent also emits its print page and open doors. |
| `scripts/indexnow.ts` | `seasonalHubIndexPaths()`. Advent doors stay on the existing door loop. |
| `lib/llms.ts` | Hubs with `llms: true`. First responders still uses the year-aware sentence from its module. |
| `lib/seo-audit.ts` | Hubs with `audit`. |
| Homepage banners | Callout windows. The exclusive slot is still one banner, with the November handoff unchanged. |
| `components/seasonal-callouts.tsx` | Hubs without `bannerId`, on `home`, `kids`, `world`, and `classroom`. |
| `components/footer.tsx` | Hubs with `footerLabel` (appended). Links that were already in the footer stay where they are. |
| Header | Hubs with `navLabel`, while the callout window is open. Year in Review stays on its own promo. |
| `lib/calendar-path.ts` | `calendar`. Kindness Challenge and Good Neighbor stay permanent. |

If two callouts overlap on a surface, the higher `priority` wins, then the nearer `eventDate`, and the surface shows at most 2. On the homepage, hubs marked `placement: "exclusive"` still share the single banner slot that is already live (Veterans Day on November 11, World Kindness Day around it, then the news break, Giving Tuesday, Table Talk, Thanksgiving, and First Responders Day). `placement: "alongside"` (Advent, Year in Review) can sit with that winner. A new hub with no `bannerId` is rendered by `SeasonalCallouts` and counts toward the cap of 2. It does not replace the exclusive slot.

`ogImage` is optional. Hubs whose social image is chosen from a story keep that logic on the page.

These stay outside the registry on purpose:

- The news-break banner is site chrome in `site.config.ts`, not an event hub.
- Year in Review sitemap and IndexNow stay in `lib/year-in-review.ts` because the page becomes indexable on its publish date and stays indexable after the promo ends. The registry only owns the promo window, and validation checks that window against the edition.
- Kindness Challenge and Good Neighbor are calendar links, not seasonal hubs.
- Always-on links inside a page's pill row (the Advent link on the kids page) are not date-windowed callouts.

## Converting an open hub PR

Rebase the PR onto this registry, then:

1. Keep the page, its `lib/` module, pins, and styles.
2. Delete the edits to `app/sitemap.ts`, `scripts/indexnow.ts`, `lib/llms.ts`, `lib/seo-audit.ts`, `lib/homepage-banner.ts`, `lib/calendar-path.ts`, and the hand-added banner mount, footer link, and kids or world or classroom callout.
3. Add one `data/seasonal-hubs/entries/<slug>.ts` using the object below.
4. Leave story files and the daily publish jobs alone.

The objects below are the registry entry each open PR would need. They are not added in this change. Paths, titles, windows, and copy are taken from that PR's branch.

### #63 Winter break countdown

`cursor/winter-break-countdown-dfe4`. Page `/classroom/countdown/2026`. Sitemap only while `countdownIndexable`. No IndexNow, llms, or homepage banner in that PR. Kids and classroom got standing links, which are not a date window.

```ts
export const hub: SeasonalHub = {
  slug: "winter-break-countdown",
  path: "/classroom/countdown/2026",
  title: "Last Day Before Winter Break",
  description: "A 10-minute classroom countdown of 10 kid-safe stories from 2026, with a one-page handout to print.",
  eventDate: "2026-12-18",
  callout: {
    start: "2026-12-14",
    end: "2026-12-19",
    timeZone: "America/Denver",
    surfaces: ["kids", "classroom"],
    text: "A 10-minute countdown of 10 kid-safe stories, with a one-page handout.",
    priority: 25,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.6 },
  llms: false,
};
```

The PR hides the page until `publishOn` (`2026-12-14`). If the sitemap must stay dark before that date, omit `sitemap` and keep the date check in `lib/classroom-countdown.ts`, the same way Year in Review does.

### #66 Readers' Choice 2026

`cursor/readers-choice-2026-e2c6`. Page `/readers-choice/2026`. Sitemap only after the ballot is public (`2026-12-15`). No IndexNow or llms edits. The callout lives on the year-in-review page, not the global banner slot.

```ts
export const hub: SeasonalHub = {
  slug: "readers-choice-2026",
  path: "/readers-choice/2026",
  title: "Readers' Choice: Good News Story of 2026",
  description: "Vote for the Good News Story of 2026. Voting closes December 29. The winner is announced December 31.",
  eventDate: "2026-12-31",
  callout: {
    start: "2026-12-15",
    end: "2026-12-31",
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "Readers' Choice is open. Vote for the Good News Story of 2026.",
    priority: 14,
    placement: "alongside",
  },
  llms: false,
};
```

Omit `sitemap` until the phase is not `hidden`, or the page will be listed before it is public. This overlaps Year in Review and, through December 24, Advent. Priority 14 sits above both, so on those days it takes a slot and one of them drops. Lower it if the ballot should not replace Advent.

### #67 Winter solstice

`cursor/winter-solstice-roundup-428a`. Page `/solstice/2026`. Homepage and world, December 18–23, 2026. Sitemap weekly 0.7. In llms.txt and IndexNow.

```ts
export const hub: SeasonalHub = {
  slug: "solstice-2026",
  path: "/solstice/2026",
  title: "Longest Night, Brightest Stories",
  description: "The December 21, 2026 solstice is the longest night in the north and the longest day in the south. Verified stories from the archive.",
  eventDate: "2026-12-21",
  callout: {
    start: "2026-12-18",
    end: "2026-12-23",
    timeZone: "America/Denver",
    surfaces: ["home", "world"],
    text: "Longest Night, Brightest Stories: a world roundup for the solstice.",
    priority: 55,
    placement: "exclusive",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  audit: {
    kind: "solstice",
    schema: "listing",
    file: "app/(site)/solstice/[year]/page.tsx",
    sourceFile: "app/(site)/solstice/[year]/page.tsx",
  },
};
```

Without `bannerId`, this does not enter the old exclusive picker. Priority 55 still ranks it above Advent (10) and Year in Review (12), so those days show this callout plus one of those two.

### #68 New Year 2027

`cursor/new-year-2027-a6fb`. Page `/new-year/2027`. Homepage and world, December 30, 2026 through January 2, 2027.

```ts
export const hub: SeasonalHub = {
  slug: "new-year-2027",
  path: "/new-year/2027",
  title: "Midnight Around the World: The First Good News of 2027",
  description: "Follow the new year west from the Line Islands, with a verified archive story at each stop and the first stories of January 1 as they are published.",
  eventDate: "2027-01-01",
  callout: {
    start: "2026-12-30",
    end: "2027-01-02",
    timeZone: "America/Denver",
    surfaces: ["home", "world"],
    text: "Midnight Around the World: the first good news of 2027.",
    priority: 55,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  audit: {
    kind: "new-year",
    schema: "listing",
    file: "app/(site)/new-year/[year]/page.tsx",
    sourceFile: "app/(site)/new-year/[year]/page.tsx",
  },
};
```

### #69 Good News by the Numbers

`cursor/good-news-by-the-numbers-6fa9`. Page `/year-in-review/2026/numbers`. It extends the Year in Review sitemap row. No banner, llms, or IndexNow list of its own in that PR. Treat it as a child of Year in Review, not a second promo.

```ts
export const hub: SeasonalHub = {
  slug: "year-numbers-2026",
  path: "/year-in-review/2026/numbers",
  title: "2026 Good News by the Numbers",
  description: "Sourced impact counts from the 2026 archive. Each figure is quoted from its story. Totals add only identical units and are not a census.",
  eventDate: "2026-12-15",
  sitemap: { changeFrequency: "weekly", priority: 0.6 },
  indexNow: true,
  llms: false,
  audit: {
    kind: "year-numbers",
    schema: "listing",
    file: "app/(site)/year-in-review/[year]/numbers/page.tsx",
    sourceFile: "app/(site)/year-in-review/[year]/numbers/page.tsx",
  },
};
```

Keep the page out of the sitemap until Year in Review is indexable if that gate should still apply.

### #70 Tonight's Good News

`cursor/bedtime-good-news-a666`. Page `/bedtime`, plus one URL per indexable night. Not a single-date event. The night list should stay in `lib/bedtime.ts` the way Advent doors stay in `lib/advent.ts`. Register the index only.

```ts
export const hub: SeasonalHub = {
  slug: "bedtime",
  path: "/bedtime",
  title: "Tonight's Good News",
  description: "One gentle good-news story for bedtime. A short read-aloud, a pillow question, and a slower listen button, for a grown-up to read with a young child.",
  eventDate: "2026-12-17",
  sitemap: { changeFrequency: "daily", priority: 0.6 },
  llms: true,
  llmsSection: "classroom",
  footerLabel: "Tonight's Good News",
  navLabel: "Bedtime",
  audit: {
    kind: "bedtime",
    schema: "listing",
    file: "app/(site)/bedtime/page.tsx",
    sourceFile: "app/(site)/bedtime/page.tsx",
  },
};
```

`eventDate` is only the tie-break date. Bedtime is evergreen, so leave `callout` off. Per-night sitemap rows stay in the bedtime module.

### #72 MLK Day of Service 2027

`cursor/mlk-day-2027-af5e`. Page `/mlk-day/2027`. `/mlk-day` redirects. Homepage January 4–18, 2027. A kids callout uses the same dates and does not take the homepage slot. Footer and calendar id `mlk`.

```ts
export const hub: SeasonalHub = {
  slug: "mlk-day-2027",
  path: "/mlk-day/2027",
  title: "MLK Day of Service 2027: A Day On, Not a Day Off",
  description: "Monday, January 18, 2027 is Martin Luther King Jr. Day, a national day of service. Verified 2026 stories of volunteering and neighbors helping, one for each state the archive can match, plus a one-page plan for schools and families.",
  eventDate: "2027-01-18",
  callout: {
    start: "2027-01-04",
    end: "2027-01-18",
    timeZone: "America/Denver",
    surfaces: ["home", "kids"],
    text: "A day on, not a day off. Verified stories of neighbors who showed up, plus a one-page plan.",
    priority: 55,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  llmsSection: "classroom",
  llmsTitle: "MLK Day of Service",
  footerLabel: "MLK Day of Service",
  calendar: { id: "mlk", label: "MLK Day of Service" },
  audit: {
    kind: "mlk-day",
    schema: "listing",
    file: "app/(site)/mlk-day/[year]/page.tsx",
    sourceFile: "app/(site)/mlk-day/[year]/page.tsx",
  },
};
```

Through January 10 this overlaps Year in Review. Priority 55 keeps both: this callout and the Year in Review line.

### #74 Lunar New Year 2027

`cursor/lunar-new-year-2027-e0a8`. Page `/lunar-new-year/2027`. Homepage and world, January 30 through February 8, 2027. Event date February 6.

```ts
export const hub: SeasonalHub = {
  slug: "lunar-new-year-2027",
  path: "/lunar-new-year/2027",
  title: "Year of the Goat: Good News from Across Asia and Beyond",
  description: "Verified stories for Lunar New Year 2027, the Year of the Goat, from places that mark the holiday and from diaspora communities when the archive has them. Each report was already checked and is linked to its source.",
  eventDate: "2027-02-06",
  callout: {
    start: "2027-01-30",
    end: "2027-02-08",
    timeZone: "America/Denver",
    surfaces: ["home", "world"],
    text: "Year of the Goat: good news from across Asia and beyond.",
    priority: 55,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  audit: {
    kind: "lunar-new-year",
    schema: "listing",
    file: "app/(site)/lunar-new-year/[year]/page.tsx",
    sourceFile: "app/(site)/lunar-new-year/[year]/page.tsx",
  },
};
```

February 1–8 also overlaps Valentine's (#79, priority 45) and Black History Month (#77, alongside). This priority keeps Lunar New Year and one of those two.

### #75 Random Acts of Kindness Day 2027

`cursor/rak-day-2027-2d23`. Page `/kindness/2027`. `/kindness` redirects. Banner February 8–21, 2027. The day is February 17. The week is February 14–20.

```ts
export const hub: SeasonalHub = {
  slug: "rak-day-2027",
  path: "/kindness/2027",
  title: "Random Acts of Kindness Day 2027",
  description: "Wednesday, February 17, 2027 is Random Acts of Kindness Day. Random Acts of Kindness Week is February 14 through February 20, 2027. Verified everyday-kindness stories from the archive, one for each state the archive can match, plus a free 7-day challenge.",
  eventDate: "2027-02-17",
  callout: {
    start: "2027-02-08",
    end: "2027-02-21",
    timeZone: "America/Denver",
    surfaces: ["home", "kids", "classroom"],
    text: "Random Acts of Kindness Day is February 17. Verified stories, plus a free 7-day challenge.",
    priority: 50,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  llmsSection: "classroom",
  llmsTitle: "Random Acts of Kindness Day",
  footerLabel: "Random Acts of Kindness Day",
  calendar: { id: "rak-day", label: "Random Acts of Kindness Day" },
  audit: {
    kind: "rak-day",
    schema: "listing",
    file: "app/(site)/kindness/[year]/page.tsx",
    sourceFile: "app/(site)/kindness/[year]/page.tsx",
  },
};
```

### #76 100 good things

`cursor/100-good-things-9de0`. Page `/classroom/100-good-things`. Kids and classroom callout every year, January 11 through February 19. No homepage banner.

```ts
export const hub: SeasonalHub = {
  slug: "hundred-good-things",
  path: "/classroom/100-good-things",
  title: "100 good things for the 100th day of school",
  description: "100 real classroom stories for the 100th day of school, in ten groups of ten. Print a checklist, a favorite-story sheet, and a kindness grid.",
  eventDate: "2027-02-01",
  callout: {
    start: "01-11",
    end: "02-19",
    recurring: true,
    timeZone: "America/Denver",
    surfaces: ["kids", "classroom"],
    text: "100 real classroom stories for the 100th day of school, ten a day, with pages to print.",
    priority: 35,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.6 },
  llms: true,
  llmsSection: "classroom",
  footerLabel: "100 good things",
  audit: {
    kind: "hundred-good-things",
    schema: "listing",
    file: "app/(site)/classroom/100-good-things/page.tsx",
    sourceFile: "app/(site)/classroom/100-good-things/page.tsx",
  },
};
```

### #77 Black History Month 2027

`cursor/black-history-month-2027-ac4f`. Page `/black-history-month/2027`. Homepage callout January 25 through February 28, 2027, beside any other banner. Calendar id `black-history`. The PR also adds always-on pills on the kids and classroom pages; those are not the date window. Use `footerLabel` for the footer link. Add `kids` and `classroom` to `surfaces` only if the callout should appear there during the window.

```ts
export const hub: SeasonalHub = {
  slug: "black-history-month-2027",
  path: "/black-history-month/2027",
  title: "Building Up Communities: Good News for Black History Month 2027",
  description: "Archive stories for Black History Month, February 1 through February 28, 2027, about communities building together. A story is included only when the report itself names a Black community, a Black-led group, or Black history.",
  eventDate: "2027-02-01",
  callout: {
    start: "2027-01-25",
    end: "2027-02-28",
    timeZone: "America/Denver",
    surfaces: ["home"],
    text: "Stories from the archive about communities building together.",
    priority: 16,
    placement: "alongside",
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: false,
  footerLabel: "Black History Month",
  calendar: { id: "black-history", label: "Building Up Communities" },
  audit: {
    kind: "black-history-month",
    schema: "listing",
    file: "app/(site)/black-history-month/2027/page.tsx",
    sourceFile: "app/(site)/black-history-month/2027/page.tsx",
  },
};
```

### #79 Valentine's 2027

`cursor/valentines-2027-hub-c260`. Pages `/valentines/2027` and `/valentines/2027/print`. Homepage February 1–15, 2027. The week the hub is about is February 8–14. Both URLs are in the sitemap, IndexNow, llms.txt, and the audit. Register the hub, and put the print path in IndexNow from the page module if it should stay a second URL. The registry submits the hub path.

```ts
export const hub: SeasonalHub = {
  slug: "valentines-2027",
  path: "/valentines/2027",
  title: "Love Thy Neighbor: Good News from Next Door",
  description: "Verified archive stories of neighbors helping neighbors for February 8–14, 2027, grouped by state, with a kid-safe set and a printable senior-center valentine kit.",
  eventDate: "2027-02-14",
  callout: {
    start: "2027-02-01",
    end: "2027-02-15",
    timeZone: "America/Denver",
    surfaces: ["home", "kids", "classroom"],
    text: "Love Thy Neighbor: good news from next door.",
    priority: 45,
  },
  sitemap: { changeFrequency: "weekly", priority: 0.7 },
  llms: true,
  llmsSection: "classroom",
  llmsTitle: "Love Thy Neighbor",
  audit: {
    kind: "valentines",
    schema: "entity",
    file: "app/(site)/valentines/2027/page.tsx",
    sourceFile: "app/(site)/valentines/2027/page.tsx",
  },
};
```

The print page needs its own audit entry if the SEO audit should keep checking `/valentines/2027/print`. A second file `entries/valentines-2027-print.ts` with `llms: true`, `llmsTitle: "Valentines for a Senior Center"`, no callout, and sitemap priority 0.5 covers that URL.

### #78 December merge train

`cursor/december-merge-train-1c96` bundles several of the branches above (solstice, New Year, Readers' Choice, by the numbers, bedtime, winter break) plus crawler and Top 5 image work that is not a hub. Rebase it by splitting the hub pieces into the entries in #63, #66, #67, #68, #69, and #70. Do not copy the merge train's combined edits to `app/sitemap.ts`, `scripts/indexnow.ts`, `lib/llms.ts`, `lib/seo-audit.ts`, or `lib/homepage-banner.ts`.
