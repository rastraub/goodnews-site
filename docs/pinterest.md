# Pinterest

Teacher and family pages can be saved to Pinterest with a plain link. The site does not load a Pinterest script, tag, pixel, or tag manager. Analytics stays the existing Vercel Web Analytics tag and GA4.

Pin images are not a `/pinterest` page. They are PNG responses. They are left out of the sitemap and are not sent to IndexNow. Each response sends `X-Robots-Tag: noindex`.

## Pin images

Each image is a vertical PNG, 1000 by 1500 pixels, drawn with `next/og` and the fonts and colors in `lib/og.tsx`. The wordmark is the `domain` value from `site.config.ts`.

The Monday in a week URL is the same Monday key as `/week`.

| Kind | Image | Page it saves |
| --- | --- | --- |
| Classroom pack | `/pin/classroom/{Monday}` | `/classroom/week/{Monday}` |
| Kindness Bingo | `/pin/printable/kindness-bingo` | `/kindness-bingo` |
| Word search | `/pin/printable/word-search-{Monday}` | `/word-search/{Monday}` |
| Homeschool pack | `/pin/printable/homeschool-{Monday}` | `/homeschool/week/{Monday}` |
| Holiday break pack | `/pin/printable/break-{edition}` | `/break/{edition}` |
| Story of the day | `/pin/printable/kids-print` | `/kids/print` |
| Table Talk | `/pin/printable/table-talk` | `/table-talk` |
| Explainer | `/pin/explainer/{slug}` | `/explainers/{slug}` |
| Kids story | `/pin/kids/{slug}` | `/story/{slug}` |
| Story | `/pin/story/{slug}` | `/story/{slug}` |

Holiday break edition slugs live in `data/break-editions.ts` (for example `thanksgiving-2026`).

A kids pin exists only when that story is already on `/kids`: published, `kidFriendly`, with a read-aloud and at least two discussion questions. `/pin/story/{slug}` exists for every published story, including those classroom stories. An unknown slug returns 404.

Images live at `/pin/` rather than `/api/` because `robots.txt` disallows `/api/`, and Pinterest has to fetch the media URL.

`/pin/printable/kids-print` follows the story of the day, so it is cached for about an hour. The other pins are cached for about a day. For a pin that should not change overnight, save the story or a weekly pack.

## Photos

A pin paints a story photo only when `openGraphImage` in `lib/feed-image.ts` would already serve that file. That is the large JPEG when one is on disk, otherwise the story WebP. WebP is transcoded to JPEG because the image generator does not paint WebP. If the file is missing or cannot be painted, the pin is a text card: a short title, a subtitle, and the domain wordmark.

Kindness Bingo, holiday break packs, explainers, and Table Talk stay text cards. Their existing Open Graph images are generated text cards, not story photos.

The story page still shows the photo credit, the license, and the original newsroom. The pin links to that page. A story's Save description adds "Original reporting by" and the `sourceName` already on the story.

## Subtitles on the image

These lines reuse ages the site already tells teachers. They do not add a new grade range.

- Weekly classroom packs, homeschool packs, and word searches: "Free printable" and that week's date range, so two weeks are not the same pin. The teacher note on the page still says ages 6 to 11.
- Kid stories and the printable story of the day: ages 6-12, the classroom line in `ADDING_STORIES.md`.
- Kindness Bingo and Table Talk: "Free printable · For families".
- Holiday break: "Free printable · Holiday kindness".
- Explainers: "Good news explained".
- Other stories: the section name, then "Verified good news".

## Boards to create

The site does not create boards and does not post pins. Suggested boards:

| Board | Save these |
| --- | --- |
| Free Good News Classroom Printables | Classroom packs, homeschool packs, word searches, and the story of the day |
| Kindness Activities for Kids | Kindness Bingo, and kid-story pins about kind acts |
| Good News Explained | Explainers |
| Feel-Good Stories | `/pin/story/{slug}` |
| Holiday Kindness | Holiday break packs and Table Talk |

## Save link

The control is a normal anchor that opens in a new tab. The href is:

`https://www.pinterest.com/pin/create/button/?url=...&media=...&description=...`

- `url` is the absolute page URL, with `utm_source=pinterest`, `utm_medium=social`, and `utm_campaign=pin`.
- `media` is the absolute pin image URL.
- `description` is the page description. Stories also name the original newsroom.

Do not add `pinit.js`, a Pinterest pixel, or any other Pinterest script.

## Rich Pins

These pages set:

- `og:type` = `article`
- `og:title`
- `og:description`
- `og:image`
- `og:site_name` (the publication name from `site.config.ts`)
- `article:published_time`

The pin PNG is an additional `og:image`. When the page already had a photo or a landscape card, that image stays first so other apps keep it.

Where the published time comes from:

- Stories: the same edition time the story page already uses.
- Classroom packs, homeschool packs, and word searches: the newest story date in that week.
- Holiday break: the edition start date in `data/break-editions.ts`.
- Explainers: the explainer's `date` (and `updated` when that field is set).
- Table Talk: the Thanksgiving date that page already names for its year.
- Kindness Bingo: `SITE_LAUNCH` in `lib/weeks.ts`. The card has no edition date. Do not invent a different one.
- Story of the day: that story's edition time.

## Domain verification

1. In Pinterest, claim the domain and choose the HTML tag method.
2. Copy only the content value, not the whole tag.
3. Set `PINTEREST_DOMAIN_VERIFY` to that value. See `.env.example`.
4. Redeploy. English and Spanish pages then include `<meta name="p:domain_verify" content="...">`.
5. Leave the variable unset and the tag is omitted. Nothing else from Pinterest is added either way.

## Not in this repo

There is no Kids Explain It card, Pen Pals page, or countdown. Do not add a pin for a page that is not here.

## Check

`npm run pins` renders one sample of each type (classroom, printable, explainer, kids story, story) and checks that each file is a 1000 by 1500 PNG. It also checks the Save URL. `npm run build` runs that check. It does not call Pinterest.

## What an editor still fills in

- `PINTEREST_DOMAIN_VERIFY`, after the Pinterest account exists. Paste the content value only.
- The five boards above, and the pins themselves. Saving is a manual step in Pinterest. This site does not post on your behalf.
