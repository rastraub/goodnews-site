# Tazzora

A fast, mobile-first site for upbeat, verified good news from across America. Stories are Markdown files in this repo. The name, tagline, and domain (tazzora.com) live in one config file, so a rename is a one-line change.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run validate-stories   # check story files and the rename rule
npm run seo:audit          # internal links, metadata, sitemap, feeds, JSON-LD
npm run credited-outlets-report   # CSV of newsrooms credited in published stories
npm run photo-reuse-report   # groups of stories that share a photo
npm run giving-tuesday-coverage   # states still missing a Giving Tuesday pick
npm run year-in-review-gaps   # 2026 months below the daily-publishing minimum, and states still open
npm run valentines-gaps   # states and kid-safe stories on the Valentine's 2027 hub
npm run calendar-coverage   # observances in the next 60 days with fewer than 2 stories
npm run lint
npm run build
npm start
```

## SEO audit

`npm run seo:audit` checks the routes the build generates. It does not start a server and it does not call a paid API. The command writes `seo-audit-report.json` (gitignored) and prints a summary. Exit code 0 means no errors. Warnings do not fail the command.

It checks broken internal links and missing story images, titles, meta descriptions, canonical URLs, and og:image, canonical and hreflang pairs (including `/es`), sitemap coverage against the noindex rules, JSON-LD on the page types that render it, orphan indexable pages, and RSS plus the news sitemap. The news sitemap is the last 48 hours of stories and web stories.

Index rules the audit enforces, matching the site:

- A city page is noindex below 2 stories. State topics, tag topics, and country pages publish at 3 stories.
- A calendar observance is indexable only in the next 12 months and only with at least 2 matching stories.
- A morning-announcement script is indexable only inside its word-count window. Weekend URLs redirect to the previous school day.
- An empty shoutouts month is noindex.
- Archive page 2 and later are noindex, follow. The sitemap lists page 1. Crawlers can still follow the pager to every story.

Two warnings are expected and are not failures:

- Stories in the news window without a JPEG at least 1200 pixels wide. Feeds fall back to the WebP. `npm run feed-images` writes a large JPEG when the credited photo is already big enough. It does not stretch a small photo.
- Finished Spanish weeks share one intro sentence. That repeated meta description is the weekly template in `lib/spanish-editions.ts`, not a missing description.

Title and description lengths are counted in the summary. A story headline is a full sentence, so many titles are longer than 60 characters. That count is informational. The command warns only for a title under 12 characters or over 140, or a description under 25 or over 360.

GitHub Actions runs the audit as its own job with `continue-on-error`, so a new finding is a warning on the workflow and does not block the build.

## Rename the site

Edit **`site.config.ts`** and nothing else.

That file holds the site name, logo text, tagline, SEO title, description, domain, contact email, and social handles. Metadata, the footer, Open Graph images, the manifest, and email copy all read from it.

After a rename:

```bash
npm run validate-stories
```

The check fails if the name, domain, or social handles appear in source files other than `site.config.ts` and this README.

Set the public URL with `url` (it follows `domain` today). Point the real domain at the Vercel project when the name is final.

## Listen

Story pages and classroom pages can read aloud in the browser, using the device's built-in speech. No speech service, API key, or audio file is required. The controls stay hidden when the browser cannot speak. Speed and voice choices are saved on the device. See [ADDING_STORIES.md](ADDING_STORIES.md) for what the Kid version reads.

## Good News Calendar

`/calendar` lists kindness days and other positive observances for the next 12 months in America/Denver. Each date links to archive stories and, when one exists, a hub such as Veterans Day or Giving Tuesday. `/calendar/{slug}` is one observance. A page with fewer than two matching stories stays up and is left out of the sitemap. `/calendar/good-news.ics` is a static calendar file. Dates and classroom lines live in `data/good-news-calendar.ts`. See [ADDING_STORIES.md](ADDING_STORIES.md).

## Valentine's week 2027

`/valentines/2027` is Love Thy Neighbor: Good News from Next Door, for February 8–14, 2027. Stories are chosen from the archive. Pins and excludes live in `data/valentines-2027.json`. `/valentines/2027/print` is the senior-center card kit. The homepage callout runs February 1–15, 2027, America/Denver. See [ADDING_STORIES.md](ADDING_STORIES.md).

## Good News Year in Review

`/year-in-review/2026` is the year-end roundup. It can be read now and stays out of search until December 15, 2026 (America/Denver). Editor pins live in `data/year-in-review-2026.json`. See [ADDING_STORIES.md](ADDING_STORIES.md).

## Good news on this day

`/on-this-day` is a calendar of evergreen pages, one for every month and day, including February 29. `/on-this-day/october-25` pairs verified historical milestones with archive stories published on that date. `/on-this-day/today` opens the page for the current date in America/Denver. Milestones live in `data/on-this-day.json`. See [ADDING_STORIES.md](ADDING_STORIES.md) for the citation rule. A day with no milestone still renders.

## Add a story

See [ADDING_STORIES.md](ADDING_STORIES.md). Short version: add `stories/your-slug.md` and a credited image in `public/images/stories/`, then run `npm run validate-stories`. A daily job can publish by committing those files.

## Good News Quiz

Each Monday-start week since launch gets a static quiz at `/quiz` and `/quiz/YYYY-MM-DD`. Questions are built at deploy time from that week's story files. There is no model call and no quiz API. Kid mode uses stories marked `kidFriendly`. The byline is the editorial team in `site.config.ts`.

How the questions are chosen, how wrong answers are picked, and how share text stays spoiler-free is written up in [docs/good-news-quiz.md](docs/good-news-quiz.md).

- `https://www.tazzora.com/quiz`
- `https://www.tazzora.com/quiz/2026-10-05`
- `https://www.tazzora.com/quiz/2026-10-12`
- `https://www.tazzora.com/quiz/2026-10-19`

A new week appears on the next production build after that Monday's stories are in the repo. The current week stays in the set and updates when new stories land.

## Email

Copy `.env.example` to `.env.local`.

With **no** email key, the signup form still succeeds and the address is written to the server log. That is the local and preview behavior.

To send signups to Buttondown, set `BUTTONDOWN_API_KEY` to the newsletter API key (this is the variable on the Vercel project). The adapter posts to `https://api.buttondown.com/v1/subscribers` with `Authorization: Token <key>` and `{"email_address": "..."}`. Daily and membership send one tag, `daily` or `membership`. The teacher form keeps `teachers` and also sends `classroom-weekly`. An optional state on the form is subscriber metadata on that same request, for example `{"state": "state-co"}`. It is left off when the reader does not pick a state. The site does not create or send a Buttondown email. An address that is already subscribed is treated as success. Any other failure is returned to the form as an error. The form does not show success when Buttondown rejects the request. See [docs/TEACHER_EMAIL.md](docs/TEACHER_EMAIL.md) and [docs/kudos-and-state-newsletters.md](docs/kudos-and-state-newsletters.md).

`EMAIL_PROVIDER` and `EMAIL_API_KEY` still work, and they take precedence when **both** are set:

| Variable | Purpose |
| --- | --- |
| `BUTTONDOWN_API_KEY` | Buttondown API key. Used when the pair below is not set. |
| `EMAIL_PROVIDER` | `buttondown`, `beehiiv`, or `resend` |
| `EMAIL_API_KEY` | That provider's API key |
| `EMAIL_PUBLICATION_ID` | Beehiiv publication id |
| `EMAIL_AUDIENCE_ID` | Resend audience id |

When `EMAIL_PROVIDER` is `buttondown`, the same subscribers endpoint and `Token` header are used, with the same tags. Daily and membership send one tag. The teacher form sends `teachers` and `classroom-weekly`. The `BUTTONDOWN_API_KEY` path sends those tags too. Both paths add the state metadata only when the reader picked a state.

Beehiiv uses `Authorization: Bearer` and `POST https://api.beehiiv.com/v2/publications/{EMAIL_PUBLICATION_ID}/subscriptions`.

Resend uses `Authorization: Bearer` and `POST https://api.resend.com/audiences/{EMAIL_AUDIENCE_ID}/contacts`.

If the provider rejects an address, the form shows an error. If no key is set, it logs and shows success.

## Story tips

`POST /api/submit` validates the form and calls `handleStorySubmission` in `lib/submissions.ts`. The Submit a story form is the reader tip form. It keeps a hidden honeypot field and a per-IP rate limit (5 tips a minute). Names, emails, cities, summaries, and links have length limits. Line breaks are stripped from single-line fields, and the email body escapes HTML.

- Every tip is logged.
- When `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` are all set, the tip is emailed with nodemailer. From and To are the site mailbox (`cheers@tazzora.com`, `siteConfig.contactEmail`). Reply-To is the submitter's email. The subject looks like `[Tazzora story tip] Neighbors fixed the library roof...`. The body lists every submitted field, the page URL, and a timestamp.
- Intended mail host: Gmail or Google Workspace. `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465` (implicit TLS), `SMTP_USER=cheers@tazzora.com`, and `SMTP_PASS` set to an app password for that mailbox. Port 587 uses STARTTLS instead.
- If any SMTP variable is missing or the port is not a number, the server logs that and does not send mail. The form still shows the thank-you message. `npm run build` does not need these variables.
- When the disk is writable, the tip is appended to `data/submissions/inbox.jsonl` (gitignored).
- Set `SUBMISSION_WEBHOOK_URL` to POST the same JSON to Slack, Zapier, or another inbox. That request still runs when SMTP is not configured.

A database for tips is still a later step. See below.

## Good Neighbor of the Month

A reader ballot for one neighbor, or a small group, who did something kind. Pages:

- `/good-neighbor` is the current month.
- `/good-neighbor/YYYY-MM` is that month's archive. The current month's archive URL points its canonical tag at `/good-neighbor`.
- `/good-neighbor/winners` lists named winners.

Voting is open on the 1st through the 25th, Eastern Time, the same clock as the edition line. On the 26th the month shows results. The next morning deploy is what flips the static page. The badge on a story and the winners index follow that deploy when the tally is in the file store. With Upstash, the ballot, the winners index, and the story badge also check the API in the browser.

Nominees are chosen in `lib/good-neighbor.ts` from that month's archive: an individual or small group doing something kind, in Heroes, Community, or a person-scale animal story. Science, health-tech, wildlife programs, and on-duty first-responder stories stay off. Those responder stories already have `/topic/first-responders`. The ballot aims for 10 stories and stays between 8 and 12. A thin month shows however many qualify.

**Storage decision.** This repo does not have a database. Cheers are a log line plus a browser flag. Story tips are email, an optional webhook, and a gitignored `inbox.jsonl` that Vercel does not keep. The newsletter key talks to an email vendor, not a vote box. Shared Good Neighbor totals are therefore **off**. The page ships with **Cheer your favorite**: one cheer per browser per month, stored in `localStorage`, not sent to the server. The share line is still `I voted for … on Tazzora`. No voter name, email, or IP is stored. Nothing new was added that the owner has to pay for or sign up for.

To turn on shared totals later, pick one store. Both need `GOOD_NEIGHBOR_IP_SALT` set to a long random string (at least 16 characters). The salt only hashes the browser id and, for rate limits, the network address. The raw address is not written down.

| `GOOD_NEIGHBOR_VOTES` | Also set | Use it when |
| --- | --- | --- |
| unset | | Cheer fallback. This is the default. |
| `file` | `GOOD_NEIGHBOR_IP_SALT` | A host with a persistent disk. Votes go in `data/good-neighbor-votes.json` (gitignored). Do not use this on Vercel. The filesystem there does not keep the file. |
| `upstash` | `GOOD_NEIGHBOR_IP_SALT`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Vercel. Create a free Redis database at Upstash (Vercel KV is the same REST API). No npm package is added. The URL must be `https`. |

If the flag is set but the settings are incomplete, the site stays on the cheer fallback and logs a warning. The API is `/api/good-neighbor`. It rate-limits by a hash of the IP, refuses a second vote from the same browser id, and returns only story slugs and counts.

**Pin and exclude.** Edit `data/good-neighbor.json`. Pins are forced onto that month's ballot first, even if the automatic filters would drop them. Excludes are removed. A pin has to be a published story dated in that month. At most 12 pins. Do not list a slug in both arrays. `winner` is optional. After the 25th it names the winner even if the tallies disagree. The slug has to be on the ballot, so pin it first if the filters would leave it off.

```json
{
  "2026-10": {
    "pin": ["fort-myers-diner-second-chance"],
    "exclude": ["overland-park-warm-arms"],
    "winner": "wyandotte-roof-tarp"
  }
}
```

Leave `pin` and `exclude` as empty arrays when you are not overriding that month. `npm run validate-stories` fails if a slug is unknown, drafted, or dated outside the month.

The byline on these pages is the Tazzora Editorial Team. Vote totals never include a person's name.

## Deploy on Vercel

1. Import this GitHub repo in Vercel. Framework preset: Next.js. Build command: `npm run build`. Install command: `npm install`.
2. For Buttondown, set `BUTTONDOWN_API_KEY`. Or set `EMAIL_PROVIDER` and `EMAIL_API_KEY` together; that pair takes precedence. Leave every email key empty and signups still succeed and log.
3. For story tips, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`. For Gmail or Google Workspace use `smtp.gmail.com`, port `465`, user `cheers@tazzora.com`, and an app password. Leave them unset and the form still thanks the reader; the tip is logged (and webhooked if `SUBMISSION_WEBHOOK_URL` is set). The build does not require them.
4. Add `SUBMISSION_WEBHOOK_URL` if tips should also reach a webhook. The filesystem on Vercel does not keep `inbox.jsonl`.
5. Deploy. `main` (or a merged pull request) publishes the site.
6. Add `tazzora.com` and `www.tazzora.com` in the Vercel project settings. Production currently redirects the apex to `www`, and absolute URLs in `site.config.ts` follow that host. The domain is registered at GoDaddy, so point those DNS records at Vercel after the project is deployed. A later rename is still just `site.config.ts`.
7. Optional, for Search Console and Bing HTML-tag verification: set `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` (see `.env.example`) and redeploy. A production build also pings IndexNow when `VERCEL_ENV=production`. Set `CRON_SECRET` as well. A production cron submits the day's new stories to IndexNow; the route refuses the request when `CRON_SECRET` is unset.
8. Google Analytics 4 reads `gaMeasurementId` in `site.config.ts`. Leave `NEXT_PUBLIC_GA_MEASUREMENT_ID` unset on Vercel unless you are overriding that ID. Vercel Web Analytics loads from the shared document shell (`components/site-frame.tsx`), which both root layouts render.

Sitemaps and feeds:

- `https://www.tazzora.com/sitemap.xml` (includes `/explainers` and each explainer)
- `https://www.tazzora.com/explainers` (evergreen guides; not a news feed)
- `https://www.tazzora.com/news-sitemap.xml` (stories from the last 48 hours)
- `https://www.tazzora.com/good-news-index` (monthly editions; each month also has `/good-news-index/YYYY-MM/index.csv`)
- `https://www.tazzora.com/rss.xml`
- `https://www.tazzora.com/atom.xml`
- `https://www.tazzora.com/llms.txt` (a short map of the site for answer engines, rebuilt with the other feeds)
- `https://www.tazzora.com/llms-full.txt` (the last 7 days of stories and the current classroom pack, as plain text)
- `https://www.tazzora.com/smartnews.xml` (SmartNews only; the other feeds do not use the SmartNews namespace)
- `https://www.tazzora.com/world/rss.xml` (stories from outside the United States)
- `https://www.tazzora.com/kids/rss.xml`
- `https://www.tazzora.com/es/rss.xml` (weekly Top 5 in Spanish)
- `https://www.tazzora.com/category/animals/rss.xml` (same pattern for every section)
- `https://www.tazzora.com/state/colorado/rss.xml` (same pattern for every state, including an empty channel)
- `https://www.tazzora.com/country/japan/rss.xml` (same pattern for every country slug; not listed on `/feeds`)
- `https://www.tazzora.com/feeds` (copy links, plus Feedly and Inoreader, for the feeds above except country feeds)

For a newsroom, nonprofit, school, or reporter named in a story:

- `https://www.tazzora.com/featured` is the badge, the embed code, and suggested share text.
- `https://www.tazzora.com/featured/{story-slug}` fills that kit in for one story. Those pages are noindex and are not in the sitemap.
- `https://www.tazzora.com/widgets` has a headline widget for each state and a latest widget. `/embed/latest` and `/embed/{state-slug}` are the frames. They do not use cookies.

## Good News Wire

`/wire` lets a local paper, school newsletter, library, church, HOA, or other small publisher republish Tazzora's headlines and summaries for free. Commercial and non-commercial uses are both allowed. Each use needs a credit link to the Tazzora story and a credit link to the original newsroom. Web republishers should put `rel="canonical"` on the link to the story. Do not paste the original article. Photos stay off the wire unless a story's image credit or license names Tazzora or SBBnet, Inc. Creative Commons and public-domain photos are not included.

Feeds are built with the site from the story files. The RSS channel helper in `lib/feed.ts` is shared with the other feeds.

- `https://www.tazzora.com/wire`
- `https://www.tazzora.com/wire/feed.xml` (RSS 2.0, full summary and credit)
- `https://www.tazzora.com/wire/feed.json` (JSON Feed 1.1)
- `https://www.tazzora.com/wire/kids/feed.xml` and `/wire/kids/feed.json` (stories with `kidFriendly: true`, using the classroom summary)
- `https://www.tazzora.com/wire/colorado/feed.xml` (same pattern for every state slug; `/wire/co/feed.xml` redirects)

The page also has a copy block for this week's five summaries, in HTML and plain text, and a small bulletin for print. Removal and corrections go through `/contact`, `/submit`, or cheers@tazzora.com. The page is in the sitemap as a WebPage. `/feeds`, the footer, `/featured`, and `/sources` link to it.

English stays at the site root. Spanish is a weekly Top 5 at `/es/buenas-noticias/{monday}`, not a copy of every URL. `lib/i18n.ts` pairs each edition with that week's English roundup. Do not add a blanket `/es` prefix there. Current English URLs do not move. See [ADDING_STORIES.md](ADDING_STORIES.md) for how a week gets a Spanish file.

State-and-category pages (`/state/colorado/animals`) and topic pages are added to the sitemap only after at least three stories support them. A city page (`/state/colorado/city/denver`) exists for every city in the archive. It enters the sitemap at two stories. A one-story city page stays linked from its state or country page and is marked noindex. Country pages with fewer than three stories stay on `/world` and are left out of the sitemap.

The project is the App Router. No extra Vercel config file is required. Do not add `middleware.ts`: it runs on every request. Story photos stay as plain images (`images.unoptimized`) because they are already sized WebP files. Pages, feeds, and sitemaps are static build output with long cache headers; the only functions are the forms (`/api/subscribe`, `/api/submit`, `/api/cheer`, `/api/good-neighbor`) and a search query. The Good Neighbor page does not call that route until `GOOD_NEIGHBOR_VOTES` is fully configured.

## Good News Index

`/good-news-index` is the archive of monthly editions, starting with October 2026. `/good-news-index/YYYY-MM` is that month, generated at build time from published story files. A later month appears on the next build once it has a published story. Do not hand-edit ranks or totals.

The open month is marked month to date and shows the newest story date in the edition. Counts are stories Tazzora published: by state (and per 1 million residents), category, topic, classroom flag, How to help link, and country. The population denominator is the July 1, 2024 U.S. Census resident estimate in `lib/population.ts` (`NST-EST2024-POP`). The index is not a measure of how good a state is.

A production deploy pings IndexNow for the landing page and each edition, the same way it pings weekly roundups. The news sitemap stays stories from the last 48 hours. The index is a dataset page, so it is in `sitemap.xml` and not in `news-sitemap.xml`.

## What's left

- Cheer counts are the number in the story file, plus one in the reader's browser. `POST /api/cheer` only logs. A database can make counts shared.
- Good Neighbor totals are a cheer in the browser until `GOOD_NEIGHBOR_VOTES` is `file` or `upstash`. See Good Neighbor of the Month above.
- Story tips are emailed when `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` are set. Otherwise they are logged and optionally webhooked. They are not in a database yet (`lib/submissions.ts`).
- Membership is a waitlist. Card billing is not wired.
- ZIP lookup uses prefix ranges. It is good enough to jump to a state, not a town-level geocoder.
- Short vertical video for social is not in this version.
