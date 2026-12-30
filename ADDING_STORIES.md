# Adding stories

A story is one Markdown file in `stories/`. A daily job can publish by committing a new file. The next deploy builds it. There is no CMS and no database row.

Check the file before you commit:

```bash
npm run validate-stories
```

`npm run build` runs the same check. Invalid front matter fails the build with the filename and the field that broke.

The schema lives in `lib/story-schema.ts`. It is strict: a typo in a field name is an error, and a published story must set `editorApproved: true`.

## File name

`stories/your-slug.md`

The slug is the filename without `.md`. Use lowercase kebab-case. It becomes the URL `/story/your-slug`.

## Front matter

```yaml
---
title: "A clear, honest headline"
shortTitle: "Shorter line for the Top 5 row"
emphasis: "optional phrase"
dek: "One or two sentences a reader can trust. This is the summary on the card."
date: "2026-10-06"
city: "Akron"
country: "US"
state: "OH"
alsoStates:
  - "ID"
place: "Optional label when one city is not enough"
category: "animals"
sourceName: "Ideastream"
sourceUrl: "https://example.com/the-original-article"
image: "/images/stories/your-photo.webp"
imageAlt: "What the photo actually shows"
imageCaption: "Say if the photo is illustrative and not the subject of the story."
imageCredit: "Photographer / Wikimedia Commons"
imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Example.jpg"
imageLicense: "CC BY 2.0"
imageLicenseUrl: "https://creativecommons.org/licenses/by/2.0/"
imageTreatment: "none"
howToHelp:
  - label: "A real place a reader can act"
    url: "https://example.org/help"
    kind: donate
featured: false
top5: 1
cheers: 0
draft: false
editorApproved: true
correction: "Optional. If set, it shows on the story and the corrections page."
---
```

### Fields

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Honest headline. No clickbait. |
| `shortTitle` | no | Compact line for Today's Top 5. Falls back to `title`. |
| `emphasis` | no | A phrase inside `title` that renders in italic. |
| `dek` | yes | The deck under the headline. |
| `date` | yes | `YYYY-MM-DD`. Quote it so YAML does not surprise you. |
| `city` | yes | Town or city the story is about. Use the same spelling each time (`Denver`, not `denver`). `St. Louis` and `Saint Louis` in the same state are one page. The same name in two states stays two pages. Use `place` when the label is a park, a county, or a region rather than the town. |
| `country` | no | ISO 3166-1 alpha-2 code, uppercase, such as `JP` or `US`. Omit it on a United States story. The default is `US`. |
| `state` | US only | Two-letter USPS code, including `DC`. Required when `country` is `US` or omitted. Leave it off for every other country. |
| `latitude` | no | Decimal degrees. Set it with `longitude` only when the city name would put the Good News Map pin in the wrong place. It has to fall in `state`. Leave both off for a normal city. |
| `longitude` | no | Decimal degrees. Set it with `latitude`, or leave both off. |
| `alsoStates` | no | Other US states this story should appear in. Do not repeat `state`. Leave it off outside the United States. |
| `place` | no | Overrides the default "City, State" or "City, Country" label. |
| `category` | yes | `heroes`, `animals`, `science`, `community`, or `health-tech`. |
| `tags` | yes on a new story | Two to five labels from `lib/tags.ts`, such as `animal-rescue` or `school-lunch`. A topic page is created only after at least three stories share that tag. Validation rejects a tag that is not in the vocabulary, and it rejects a list that is not two to five labels. Omitting `tags` entirely still builds, so a file that lands on `main` before it is tagged does not take the site down. Do not rely on that. Set the tags. |
| `sourceName` | yes | The newsroom that reported it. |
| `sourceUrl` | yes | `https` link to the original article. Use the URL exactly. |
| `image` | yes | WebP path under `public`, for example `/images/stories/pony.webp`. Also add `pony-sm.webp`, about 360px wide, for thumbnails. A `pony-1600.jpg` is optional. When you replace a photo, use a new name such as `pony-v2.webp`. See Photos. |
| `imageAlt` | yes | Describe the actual photo. |
| `imageCaption` | yes | Shown under the photo. Say when it is not the real subject. |
| `imageCredit` | yes | Photographer and source. |
| `imageCreditUrl` | yes | Page for the photo. |
| `imageLicense` | yes | Short license name. |
| `imageLicenseUrl` | yes | Link to the license. |
| `imageTreatment` | no | `none` (default) or `warm` (a light sepia, used for diner photos). |
| `imageReuseReason` | no | Why this story reuses a photo. At least 15 characters. Leave it off unless the reuse is specific, such as a follow-up on the same named animal. See Photos must be fresh. |
| `howToHelp` | yes | At least one link. `kind` is `donate`, `volunteer`, `thank`, or `learn`. |
| `featured` | no | `true` makes it eligible to be the story of the day. The newest featured story wins. |
| `top5` | no | Rank `1` through `5`. Each number can be used once. |
| `worldPick` | no | `true` on one story from outside the United States. That story is the bonus "Around the World" link in the morning email, and the spotlight on the homepage and state pages. Leave it off US stories. Only one story may have it. |
| `kidFriendly` | no | `true` only when a teacher can read the story aloud with children about ages 6 to 12. Requires `kidSummary` and `kidQuestions`. Defaults to false. Leave it off stories centered on death, serious illness, violence, crime, accidents with injuries, abuse, war, or addiction. |
| `kidSummary` | with `kidFriendly` | About 60 to 110 words in plain language, accurate to the story and its source. No invented facts or quotes. A teacher should be able to read it aloud. Leave it off when `kidFriendly` is false. |
| `kidQuestions` | with `kidFriendly` | Two or three discussion questions: feelings, kindness, how a class could help, or a simple science or geography question. Leave them off otherwise. The Friday pack prints the first two. |
| `kidWord` | no | One vocabulary word already in the story, for the Friday pack. Requires `kidDefinition` and `kidFriendly`. Leave it off when you do not have a definition taken from the story. Do not invent one. |
| `kidDefinition` | with `kidWord` | A short definition a teacher can read to ages 6 to 11. It has to match the word as the story uses it. Leave it off otherwise. |
| `cheers` | no | Starting cheer count. Defaults to 0. Readers add one in their own browser. |
| `draft` | no | `true` keeps it out of the site. It is still validated. |
| `editorApproved` | yes | Must be `true` for anything that is not a draft. This is the publish switch. |
| `correction` | no | Public correction. It appears on the story and on `/corrections`. Feeds and article markup then use a modified time 12 hours after that story's publish time. The file has a date, not a clock time. |
| `updates` | no | Follow-ups on this same URL. Leave it off when there is nothing new. See Follow-ups below. |

The body under the front matter is the original summary. Write it yourself. Do not paste the source article. Aim for a short, sourced account, at least 40 words. Paragraphs separated by a blank line. Links look like `[label](https://example.com)`.

## Follow-ups

A follow-up is original reporting on a story that is already published: what happened next, or where things stand now. Edit the existing file. Do not add a second story, and do not change the filename. The public URL stays `/story/your-slug`.

Leave `updates` off until you have a checked note. Do not invent a follow-up, a source, or a help link to fill the page. `/follow-ups` is an intentional empty state until the first real note lands.

Add the field to the story's front matter:

```yaml
updates:
  - date: "2026-11-04"
    text: "A short original note on what happened next. Checked against a source. Do not paste the other outlet's article."
    sourceName: "Ideastream"
    sourceUrl: "https://example.com/the-follow-up"
    howToHelp:
      - label: "A real place a reader can act now"
        url: "https://example.org/help-now"
        kind: donate
```

| Field | Required | Notes |
| --- | --- | --- |
| `date` | yes | `YYYY-MM-DD`, quoted. On or after the story `date`. One note per date. The story `date` stays the publication date. |
| `text` | yes | Your own note, 40 to 800 characters. It shows as `Update, Nov 4, 2026` near the top of the story, after the summary. |
| `sourceName` | no | The outlet or page you checked. Set it only together with `sourceUrl`. |
| `sourceUrl` | no | `https` link for that source. Omit both fields when the note has no separate source. |
| `howToHelp` | no | The way to help **now**. Same shape as the story's `howToHelp`: `label`, `url` (`https`), and `kind` (`donate`, `volunteer`, `thank`, or `learn`). At most six links. |

`howToHelp` on a follow-up replaces the sidebar until a newer follow-up sets its own list. A later note that omits `howToHelp` leaves the previous follow-up's links in place. To go back to the original story links, repeat that original list on the new note. Omit `howToHelp` when the way to help has not changed.

The newest follow-up sets `dateModified` in the article markup and the story's sitemap date. The publish date does not move, and the news sitemap still uses the original publication time. A follow-up on a later day is 09:00 UTC that day. A follow-up on the story's own date has no clock, so it is 12 hours after that story's publish time, the same offset as a correction.

`/follow-ups` lists every story that has a note, newest first, and links each one back to `/story/your-slug`. The footer links there. `/follow-ups/rss.xml` is one item per note, and each item's link is the original story URL. A reader who has an update uses the existing form at `/submit`.

Run `npm run validate-stories` after the edit. A date before the story, a duplicate date, a source with only one of the two fields, or an `http` link fails the build.

## Stories outside the United States

Use the same verification bar as a domestic story. The source is a reputable local newsroom or an international desk, the URL is `https`, and the summary is checked against that report. Do not lower the bar to fill a country page.

```yaml
city: "Osaka"
country: "JP"
```

- Set `country` to the uppercase ISO code. `jp` and `Japan` both fail.
- Omit `state` and `alsoStates`. A state code on a non-US story fails validation.
- `city` is still required. Use `place` when one city is the wrong label.
- The story appears at `/country/japan` (the code redirects to the name slug), in `/world`, in the main RSS and news sitemap, and in `/country/japan/rss.xml`. It does not appear on a US state page.
- Existing US files can keep omitting `country`. They stay `US` and keep `state`.
- `worldPick: true` marks the one international story for the day. See the daily job below.

### Pages that appear on their own

State topic pages and tag pages are created only when at least three published stories belong there. A thinner combination is not a page, so it is not in the sitemap and it does not rank. City pages are the exception: every city in the archive gets a page.

- `/state/colorado/animals` is that state's stories in one category. It needs three stories.
- `/state/colorado/city/denver` is one US city. The page exists as soon as one story names that city. It is indexable, listed in the sitemap, and included in the IndexNow ping once the city has two stories. A city with one story still renders and is linked from the state page, but the page is noindex and left out of the sitemap.
- City names are normalized. Case, punctuation, and the abbreviations `St.`, `Ft.`, and `Mt.` share one URL. `St. Louis` and `Saint Louis` in Missouri are `/state/missouri/city/saint-louis`. `Fort Worth` and `Ft. Worth` are `/state/texas/city/fort-worth`. Springfield in Illinois and Springfield in Missouri stay different pages because the state is part of the URL. The intro on the page is counted from the stories: how many, the date range, and the top categories. It does not add facts about the city that are not in the archive.
- `/country/japan/city/osaka` follows the same city rule outside the United States. Those pages are linked from the country page.
- `/topic/animal-rescue` is a tag shared by at least three stories. The index of those pages is `/topics`.

A country page with fewer than three stories stays linked from the world index, but it is left out of the sitemap and marked noindex. State pages themselves stay up even when a state has only one story. Pick tags from `lib/tags.ts`. Do not invent a tag to force a page. If a real topic is missing from that list, add the slug, a human title such as "Good news about animal rescue", and a one-sentence intro there first. Validation rejects anything else. Indexable city hubs, state topic hubs, and topic hubs are in the sitemap and in the IndexNow ping. One-story city pages are not.

`npm run city-report` lists every city by story count, marked index or noindex. `npm run validate-stories` prints the same report.

## Good News Map

`/map` places United States stories from the last 30 days on a map. The city is looked up in a public-domain Census Bureau list that ships with the site (`data/us-places.json`). There is no geocoding API and no map key. A city the list does not name, or a name that belongs to two different towns in one state, is shown on the state instead. The page lists the same stories by state, with a link to the story, the city page, and the state page.

Leave `latitude` and `longitude` off a normal city. Set both only when that lookup would be wrong: the place is missing from the census list, or `place` names a park, a trail, or a rural spot and the city would mislead. Use decimal degrees inside the story's state. An Alaska longitude west of the antimeridian can be a positive number. Do not set them outside the United States, and do not invent a spot.

The map uses the primary `city` and `state` only. `alsoStates` still adds the story to those state pages. It does not add a second pin. `kidFriendly` is the filter for classroom stories. It is not a new field.

### Stories for classrooms

Use these fields only when the story is genuinely appropriate to read aloud with children about ages 6 to 12: animals, nature, science, kindness, kids doing something great, community help, sports spirit. Skip stories centered on death, serious illness or cancer, violence, crime, accidents with injuries, abuse, war, addiction, or anything a teacher would hesitate to read to a class, even if the ending is happy. Do not force a kid-friendly version of a story that is not one. Expect some stories in a batch to qualify and some not to. Do not hit a quota.

```yaml
kidFriendly: true
kidSummary: "About 60 to 110 words in plain language, accurate to the report, with no invented facts."
kidQuestions:
  - "What did the people in this story do?"
  - "What is one kind thing your class could try?"
```

- `kidFriendly: true` without a summary and two or three questions fails validation. A summary or questions without the flag also fails, so the classroom text cannot be dropped by accident.
- `kidSummary` is a read-aloud version, not a shorter headline. Use plain words. Stay accurate to the story and its source. Do not invent facts, numbers, or quotes.
- `kidQuestions` should spark a discussion: a feeling, an act of kindness, how the class might help, or a simple science or geography question tied to the story.
- `/kids` lists every published classroom story. `/kids/print` is the printable story of the day for teachers. It rotates by calendar date. A classroom story dated that day is the one that prints. If that date has none, a recent classroom story is used so the sheet is not blank.
- `/classroom` lists Good News Friday packs, newest first. `/classroom/week/2026-10-19` is one pack. The date is the Monday of that week, the same key as `/week`. The pack is what a class prints on Friday. It is built from that week's classroom stories: up to five, with a world story when the week has one, and a mix of categories and places. It prints the photo, `kidSummary`, the first two `kidQuestions`, and the place. A vocabulary line prints only when `kidWord` and `kidDefinition` are both set. The page does not invent a summary, a word, or a fact to fill a short week.
- `/homeschool` is the parent and co-op pack, not the teacher pack. `/homeschool/week/2026-10-19` uses that same Monday. It is built from published `kidFriendly` stories that already have a `kidSummary`. A week with at least four stories that also have discussion questions stays on those stories. A thinner week may add a story that has a summary and no questions. It never invents a summary, a question, or a vocabulary line. See [docs/homeschool.md](docs/homeschool.md).
- `/word-search` and `/word-search/2026-10-19` are printable puzzles for that same Monday. Words come from `kidWord`, one-word or hyphenated city and state names, and clean category labels on that week's kid-friendly stories. The page does not invent words. A week with fewer than six usable words still renders, with a note.
- `/kids/state/colorado` and `/kids/country/japan` exist only when that place has at least one classroom story. A state and a country can share a name, so the path says which is which. An empty place is not a page.
- The teacher email is a separate signup on `/kids` for adults and educators. The list tag is `teachers`. Do not collect a child's name, age, school, or email. Classroom pages do not run ads.
- A published story is also eligible for that week's Good News Quiz. Set `kidFriendly: true` when a teacher could use it in kid mode. See [docs/good-news-quiz.md](docs/good-news-quiz.md).

### Good news for coaches

`/coaches` lists a Team Huddle for every Monday since launch, newest first. `/coaches/2026-10-19` is one week. The date is the Monday of that week in the edition calendar, the same key as `/week`. A week with no new match still has a page. It borrows earlier stories that already cleared the filter, and it says those stories are from the archive.

The huddle is a short read-aloud for a coach or a parent volunteer before practice, plus two to four more stories when the week has them. Selection looks at tags (`youth-sports`, `running`, `bikes`, `playgrounds`, `inclusion`, `trails`, and kid, student, kindness, or neighbor tags) and at words in the title and deck. `kidFriendly` stories are preferred. The page does not invent a summary, a question, or a fact. The read-aloud is `kidSummary` when the story has one, and the deck otherwise. Discussion questions are `kidQuestions` when the story has them. The team kindness challenge uses a `thank` or `volunteer` link already on the story when there is one. A donate link is not turned into the challenge.

Stories that mention injuries, deaths, violence, use of force, politics, gambling or betting, or a scandal stay off the page. A pin cannot put one of those back.

Editors change `data/coaches-pack.json`. Leave both lists empty and every week stays on the automatic pick.

```json
{
  "exclude": ["a-story-slug"],
  "weeks": {
    "2026-10-19": {
      "huddle": "palm-desert-adaptive-bikes",
      "include": ["newberg-wheelchair-touchdown"]
    }
  }
}
```

`exclude` drops a slug even when it would qualify. `weeks` keys are Mondays on or after launch week. `huddle` is the read-aloud for that week. `include` adds up to four more stories. A pinned story has to be published, dated on or before the Sunday of that week, and clear the content filter. It does not also have to match the automatic theme list, so an editor can keep a story the keywords missed. A bad slug, a duplicate, a Monday before launch, or a blocked story fails `npm run validate-stories` and the build.

The pages are in the sitemap. A production deploy pings them through IndexNow with the other static pages. There is no homepage banner for this pack.

### Listening

Story pages can read the headline, the dek, and the body aloud in the browser. The control uses the device's built-in speech. There is no audio file to add, and nothing is sent to a speech service. When a story has `kidSummary`, the page also offers a Kid version that reads the headline and that summary instead of the dek and the full body. Classroom pages (`/kids`, a state or country classroom page, the printable story of the day, and each week's classroom section) can read the listed kid summaries in order. If the browser cannot speak, the buttons are left off the page. A reader's speed and voice stay in their own browser.

### Mix for a daily batch

About one in four stories in a daily batch should come from outside the United States when the batch is large enough and the reporting is strong enough. Spread those stories across more than one region. Do not force a weak story to hit the mix, and do not fill the international share from a single country. Stories from the United States stay the majority while the world edition is growing.

## Photos

Store images in `public/images/stories/` as WebP. Each story needs the full photo (`pony.webp`, about 840px wide) and a thumbnail (`pony-sm.webp`, about 360px wide). Do not upscale a smaller photo to invent the larger size.

Browsers and the CDN keep `/images` for 30 days, so overwriting `pony.webp` does not change what readers see. A replacement gets the next version in the filename: `pony-v2.webp`, `pony-v2-sm.webp`, and `pony-v2-1600.jpg`. Set `image` to the new WebP. The thumbnail and the large JPEG are that same path with `.webp` swapped for `-sm.webp` and `-1600.jpg`, which means the version stays in the stem, ahead of the extension. The one after that is `pony-v3`. Do not reuse the old filename.

Listing pages are paginated and cards use the thumbnail through `srcSet`, so a large archive does not request every full photo at once. Use photos you have the right to use, credit them, and do not present a stranger's face as the person in the story. A caption should say when a photo is illustrative.

The photo has to evoke the story's emotion and its subject. Prefer people, animals, or action. Do not use a generic empty building, an empty gym, an empty classroom, an empty pool, a vacant playground, a vacant street, or a plain exterior for a story about a person, an animal, or something that happened. Prefer a relevant scene over a literal picture of the town, the campus, or the building where it took place. A pep rally should look like a crowd celebrating, not an empty gym in another state. A swim lesson should show people in the water, not a pool under construction. A mural should show the art or someone painting, not a highway. A trail story should show a hiker or the woods, not a sign by itself. Skip product shots on a white background, parked vehicles with nobody in them, and generic signage. If the photo is not the actual scene, the caption has to include the words "Illustrative photo". Do not use a copyrighted news photo of the real people, and do not use a photo with an identifiable child's face.

### Photos must be fresh

Each story needs its own photo. Before you choose one, search the repo for the `imageCreditUrl` and run:

```bash
npm run photo-reuse-report -- --since YYYY-MM-DD
```

Use the date 90 days before the story. Do not reuse a photo another story used in those 90 days. Spacing, underscores, and URL encoding do not make it a different photo, and the same file under a different URL still counts. Prefer a photo of this story's people, animals, or place.

`npm run validate-stories` fails a story dated 2026-12-01 or later when the photo matches another story from the previous 90 days, or any later story. The error names both slugs. Pick a different photo. Set `imageReuseReason` only when the reuse is specific and you can say why in one sentence of at least 15 characters, such as a follow-up on the same named animal. Leave the field off otherwise.

Feeds, `og:image`, and the NewsArticle image prefer a sibling JPEG, `pony-1600.jpg` (about 1600px wide, 16:9 or 4:3, roughly 200 to 400 KB). The morning job does not have to create it. If the file is missing, the build still passes and those slots use the WebP.

When you want the JPEG, run:

```bash
npm run feed-images
```

The script reads `imageCreditUrl`. It downloads a larger copy only from Wikimedia Commons, of the same file the story already credits. It keeps that credit and license, writes them into the JPEG, and skips a photo that cannot reach 1200px wide without stretching by more than 15 percent. It does not replace the WebP used on the page, and it does not pick a different photo.

## What the daily job does

A morning batch is new story files. Verify each one, then rotate the homepage so the freshest news is what people see first.

1. Open the source article and confirm the URL, the date, and the facts you plan to summarize. Reputable newsrooms only, including a reputable desk outside the United States. Skip politics, tragedy-with-a-silver-lining framing, and anything already in `stories/`. For `health-tech`, also follow the rules in the next section. Aim for the mix in "Stories outside the United States": about one in four of a large batch from outside the United States, across more than one region, and only when the reporting is strong enough.
2. Add `stories/some-new-slug.md`, the full WebP, and the `-sm` thumbnail. Choose the photo with the rule in Photos: it has to evoke the story's emotion and subject (people, animals, or action), not a generic empty building, and a relevant scene is better than a literal location. Before you keep it, search the repo for its `imageCreditUrl` and follow Photos must be fresh. A photo another story used in the last 90 days fails the build. Write an original summary of at least 40 words. Do not paste the article. Set `tags` to two, three, four, or five slugs from `lib/tags.ts`. Read that file and reuse a label people already search. Do not coin a near-duplicate (`dog` next to `dogs`) or a tag that only this story would ever use. If the story truly needs a new label, add it to `lib/tags.ts` with a title and intro before you tag the story. Put the tags in the new story's front matter. Do not add them to `data/story-enrichment.json`. That file is the backfill for stories published before tags existed. Front matter wins if both places set tags, which is why new stories should carry their own.
3. Set `cheers: 0` on every new story. Do not invent a cheer count.
4. Set `editorApproved: true` and `draft: false` only after that check. Until then, keep `draft: true`.
5. Rotate the homepage. Ranks live in front matter. Each `top5` number can be used only once.
   - **Featured.** The hero is the newest story with `featured: true` (newest date wins). Set `featured: true` on the single best story of the day, and set `featured: false` on every other story, including older ones. If an older story is left featured and no newer story is featured, it keeps the hero spot.
   - **Top 5.** Assign ranks `1` through `5` to the five strongest newest stories. Remove `top5` from any story that is leaving that five. If the morning batch has fewer than five stories, fill the remaining ranks from the strongest recent stories already on the site, still using each rank once.
   - **Around the World.** Set `worldPick: true` on one story from outside the United States, and remove `worldPick` from yesterday's pick. Only one story may have it. A US story cannot have it. The morning email is sent outside this repo. After the Top 5, add a bonus link titled "Around the World": the headline, the place, and the story URL. `worldSpotlight()` in `lib/world-pick.ts` returns that story. If the flag is missing and an international story exists, the same helper rotates a recent one by calendar date, and the homepage and state pages use that rotation. Use the flag when you have a story worth the email. Do not invent one to fill the slot.
   - **For classrooms.** When a story is appropriate to read aloud with children about ages 6 to 12, set `kidFriendly: true` in that story's front matter, write `kidSummary` in about 60 to 110 plain words, and add two or three `kidQuestions`. Stay accurate to the source. Do not invent facts or quotes. Skip the flag for death, serious illness or cancer, violence, crime, accidents with injuries, abuse, war, addiction, and anything a teacher would hesitate to read to a class. Do not force one into the batch. Do not backfill classroom text into `data/story-enrichment.json`. The kids pages, `/kids/print`, the Good News Friday pack, the homeschool pack, and the word search use these fields. Add `kidWord` and `kidDefinition` only when both come from the story. Do not invent a vocabulary word to fill the pack or the puzzle. `storyOfTheDay()` in `lib/kids.ts` picks the printable story. The Friday pack rebuilds from the week's classroom stories at `/classroom/week/{Monday}`. The homeschool pack and the word search rebuild from those same fields at `/homeschool/week/{Monday}` and `/word-search/{Monday}`. Do not hand-write a pack or a puzzle. See [docs/homeschool.md](docs/homeschool.md). The teacher email is a separate adult list. Do not add a child to any list, and do not add ads or anything else that identifies a child.
6. Run `npm run validate-stories` and `npm run build`. Both have to pass. Validation prints the city coverage report (the same list as `npm run city-report`): which cities have a page, and which of those pages are indexable. The build prebuilds story, listing, and hub HTML, including one-story city pages, and it rebuilds the Good News Index from those story files, including the open month. If the archive outgrows that cap, validation fails on purpose: do not leave the extra pages to render on each request. The same build publishes that day's web story. If next Monday is missing from the Kindness Challenge file, add it before you build. See Weekly Kindness Challenge below. There is no extra file to add. Explainers are a separate folder. Do not paste an explainer into a story. If the story is about a topic that already has one, the story page links it. See Good News Explainers below.
7. Commit the new stories, the images, and the rank edits, then push to `main`. The next deploy publishes them.
8. While the Thanksgiving hub is open, run `npm run thanks-gaps` and aim a real kindness or gratitude story at a state that is still missing. Do not force a weak story just to close a gap. See 50 States of Thanks below.

Standing and seasonal slots for the Top 5 email, and the Internet Archive save for every run that publishes stories, are in Standing and seasonal slots (approved Dec 6, 2026) at the end of this file.

## 50 States of Thanks

`/50-states-of-thanks` is the Thanksgiving hub for 2026. It picks one published United States story for each state and Washington, D.C. The pick prefers gratitude, kindness, neighbors, giving back, community, veterans, and thank-you moments, and it prefers a recent people-centered story when two of them fit. A state with nothing that fits shows a link to `/submit` instead of an empty card. The page is rebuilt with the rest of the site, so a morning batch fills a gap on the next deploy. It is in the sitemap and in the IndexNow ping.

Editors can pin a story in `data/thanks-overrides.json`. Leave the file as `{}` to keep the automatic picks. A pin is the story slug. The story has to be published and filed in that state (`state` or `alsoStates`):

```json
{
  "DE": "dover-veterans-home"
}
```

A bad code, or a slug that is not filed in that state, fails `npm run validate-stories` and the build.

The homepage banner is eligible from November 1 through November 30, 2026, America/Denver. Good News Table Talk takes the single homepage slot from November 16 through November 23, and Giving Tuesday takes November 24 through December 2. Set `thanksSeason.banner` to `false` in `lib/thanks.ts` to hide the thanks banner sooner. The footer link and the link on `/local` stay, so the page is still easy to find after the banner comes down. The page links to Good News Table Talk, and that page links back.

To see which states are still open:

```bash
npm run thanks-gaps
```

## Good News Table Talk

`/table-talk` is the printable conversation deck for Thanksgiving. The URL stays the same every year. The page names the Thanksgiving of the edition year, the fourth Thursday of November. Cards are chosen from published stories. A summary is one or two sentences copied from that story's classroom text. The question is a generic prompt, not a new fact.

The content filter rejects politics, crime, violence, use of force, shootings, disasters with deaths, and illness-heavy stories. A pin cannot put a rejected story back. Editor lists live in `data/table-talk.json`:

```json
{
  "pins": [],
  "exclude": []
}
```

`pins` are story slugs, in order. `exclude` drops a slug even when it would qualify. A bad slug fails `npm run validate-stories` and the build.

The homepage banner is eligible November 16 through November 27, America/Denver, every year. It uses the single banner slot. Giving Tuesday still leads on November 24 through December 2. The page, the footer, the sitemap, and the IndexNow ping stay up after the banner comes down.

## Good news for caregivers

`/caregivers` is a weekly list for family caregivers, activity directors, senior centers, and waiting rooms. Each edition is `/caregivers/{YYYY-MM-DD}` where the date is the Monday of that week, the same Monday key as `/week`, the quiz, classroom packs, and the kindness challenge. America/Denver decides which week is open.

An edition holds five gentle stories from that week. If the week is thin, the list fills from stories in the previous 28 days that were not already used in an earlier edition. Stories do not repeat inside one week.

The content filter is the table-talk harm list (politics, crime, violence, use of force, shootings) plus the World Kindness Day block (heavy news, extra harm, tragedy in the headline or deck). A pin cannot put a rejected story back. Health stories are allowed. Kid-only classroom stories stay off unless they are also tagged or categorized as broadly gentle (seniors, neighbors, animals, community, health, and the other broad tags in `lib/caregivers.ts`), or an editor includes them.

Prefer stories tagged `seniors` when they pass the filter, then community, animals, and health.

Editor lists live in `data/caregivers-pins.json`:

```json
{
  "weeks": {
    "2026-11-02": {
      "include": ["story-slug"],
      "exclude": ["other-slug"]
    }
  }
}
```

The week key has to be a Monday. `include` forces that published slug into the edition when it passes the content filter. `exclude` drops a slug for that week. A bad slug, a duplicate, or a slug on both lists fails `npm run validate-stories` and the build. Leave `weeks` as `{}` when there are no pins.

November is National Family Caregivers Month in the United States. That sentence is shown on this page only, and only while the Denver calendar month is November. Do not add a homepage banner for it. World Kindness Day and Veterans Day already own the November homepage slot.

The page links to `/large-print`, `/large-print/{Monday}`, and `/libraries`. Those paths are the planned URLs even if the modules land in a later merge.

The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

To see which weeks are short:

```bash
npm run caregivers-gaps
```

## Press kit

`/press` is the media kit: boilerplate, facts, logos, sample stories, editorial links, and social accounts that are actually filled in. Copy comes from `site.config`. Do not add a personal name, a second contact address, or a second NewsMediaOrganization graph. The layout already emits the organization schema. Logos are the existing brand routes, not new files.

## Good News Index

The monthly index is built from published story files. Do not hand-edit ranks or totals.

- The first edition is October 2026. A story dated before that month stays in the archive and is not an edition.
- The open month is labeled month to date until the month is over. The updated-through date is the newest story date in that edition.
- A United States story counts once in the national total, and it also counts in its state and in each `alsoStates` code. Adding the state rows can come out higher than the United States total.
- Each edition is `/good-news-index/YYYY-MM`. The spreadsheet is `/good-news-index/YYYY-MM/index.csv`.
- Stories per 1 million residents use the July 1, 2024 resident population in `lib/population.ts` (`NST-EST2024-POP`). Replacing that table changes every closed edition, so do it only on purpose.
- The index counts stories this site published. It is not a measure of how good a state is.

## Credited newsrooms

Published stories name the original newsroom in `sourceName` and link the article in `sourceUrl`. The public thank-you list is `/sources`. A newsroom with at least two credited stories also has `/sources/{slug}`. A newsroom with one story stays on `/sources` and does not get its own page.

The same site is one newsroom when the source URLs share a domain (a leading `www.` does not count as a different site). Names that differ only by case or spacing are the same newsroom. A trailing `News` is the same newsroom only when the domain matches, so "ABC" and "ABC News" on one site fold together, and the same words on two sites stay apart. Different names on one domain, such as two stations that publish on a shared site, stay separate.

For outreach notes, print a CSV of every credited newsroom:

```bash
npm run credited-outlets-report
npm run credited-outlets-report -- outlets.csv
```

With no path, the CSV goes to standard output. A path writes that file. Prefer a path when you want a clean file, because `npm run` also prints the command it is running. Drafts are skipped. Columns are `outlet`, `domain`, `homepage`, `states`, `story_count`, `latest_date`, `story_urls`, and `nonprofits`. `states` lists US state names and, for a story outside the United States, the country name. `story_urls` are the summaries on this site. `nonprofits` are the `howToHelp` labels and links on those stories. The row order matches `/sources`: most stories first.

## Web story

Every date that has a published story gets an AMP web story at `/web-stories/YYYY-MM-DD`. The index is `/web-stories`. The morning job does not create a file for it, and it does not crop a poster by hand.

The build reads the stories filed on that date and keeps up to five:

- When any of those stories has a `top5` rank, the order matches the daily Top 5: ranked stories first, then the rest of that date.
- When none of them has a rank, the featured story comes first and the newest stories follow. Stories that share a date already sort by title after the featured flag, which is the same order the rest of the site uses.

The cover says "Today's good news" and the date. Each story page uses that story's photo, the short title, a one-line dek, the place, and the photo credit and license. "Read the story" opens the full article. The last page links to `/subscribe`.

`npm run build` crops a 3:4 poster from the lead photo with sharp, writes it under `public/images/web-stories/`, and runs the AMP validator. Those posters are build output. A new story file on `main` is enough.

## Giving Tuesday

`/giving-tuesday` is an evergreen guide: one featured way to help for each state and the District of Columbia. The title is "50 states, 50 ways to help." The page stays up after the day itself. A homepage banner appears only from November 24 through December 2, 2026, and then it comes down. The URL does not change.

The guide does not add organizations, links, or claims. Every card is a `howToHelp` entry already on a published United States story, plus that story's summary, city, photo, and source. The story's own `state` is the state that counts. `alsoStates` does not fill a second state.

### How a state is filled

For each state, the build ranks that state's how-to-help links. A donate, volunteer, or thank-you link outranks a learn-more link. A link whose site appears in only one state outranks a site that shows up in several states. When two links are close, the picker spreads causes so one theme does not take every card. The cause labels are animals, kids, veterans, food, housing, disaster relief, and environment, and they come from the story's tags. A story in the animals section counts as animals even without a matching tag. Disaster relief is used only when the title, the summary, or the help label already says disaster relief, hurricane relief, wildfire relief, tornado relief, flood relief, or earthquake relief. Anything else stays in More.

A card is marked "Costs nothing" only when that link's own data says so: the kind is volunteer or thank, the label asks the reader to volunteer, the label asks the reader to donate goods (food, coats, shoes, and the same kind of item), or the label starts with "Share". A gift of money is not marked that way.

A state with no published story gets a gap card that links to `/submit`. Publishing a story there fills the card on the next deploy.

### Pin a state

Edit `lib/giving-tuesday-pins.ts` when a particular story should represent a state.

```ts
export const GIVING_TUESDAY_PINS = [
  { state: "CO", slug: "the-story-slug" },
  { state: "ME", slug: "another-story-slug", url: "https://example.org/the-exact-help-link" },
];
```

`state` is the USPS code, including `DC`. `slug` is the filename without `.md`. The story must be published, in the United States, and its `state` must match the pin. `url` is optional. When you set it, copy it from that story's `howToHelp` list. The match is exact. When you omit it, the guide uses the strongest how-to-help link on that story. An empty list leaves every state on the automatic pick. A pin that does not match a real story fails `npm run validate-stories`.

### Coverage

```bash
npm run giving-tuesday-coverage
```

The script prints how many states have a pick and lists any state that does not. It does not fail the build.

## Veterans Day hub

`/veterans-day` stays up all year. It shows one kindness story about veterans for each state and Washington, D.C., chosen from stories already in the archive. November 11 does not turn the page off.

A story qualifies when it has the `veterans` tag, or when the headline or deck says veteran or honor flight. A sports “veteran” (NBA, NFL, and the other leagues) does not qualify unless the tag is set. A passing mention in the body is not enough.

The automatic pick prefers a story filed in that state over one that only lists the state in `alsoStates`. After that it takes the newest date, then `featured`, then a Top 5 rank, then a stronger veteran headline (honor flight, housing, a service dog, a medal). A state with no match shows an open card that links to `/submit`.

To replace the pick for one state, edit `data/veterans-day-pins.json`. Keys are USPS codes, including `DC`. Values are story slugs. Leave a state out to keep the automatic pick. An empty object means every state is automatic.

```json
{
  "VA": "altavista-valor-farm"
}
```

The pinned story has to be published, has to qualify, and has to be filed in that state (`state` or `alsoStates`). A bad pin fails `npm run validate-stories` and the build. The card says “Pinned” when a pin is in use. The byline on the page stays the public masthead from `site.config.ts`.

`npm run veterans-gaps` prints the states that still need a veteran story, plus the slug chosen for each covered state. The same open list is logged by `npm run validate-stories`. Open states do not fail the build. The daily run can use that list to fill the gaps.

The page is in the sitemap. A production deploy pings it through IndexNow with the other static pages. The homepage banner is eligible from November 1 through November 12, using the same New York date as the edition line, and only after a build during that window. When another November banner is also eligible, the homepage shows one banner. The handoff is in the World Kindness Day section. The hub URL itself does not change.

## First Responders Day hub

`/first-responders-day` stays up all year. The page shows October 28 of the current edition year, so the URL does not change. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

The hub is built from stories already in the archive. A story is eligible when it is tagged `first-responders`, or when it carries a role tag (`firefighters`, `police`, `ems`, `dispatch`, `search-and-rescue`). Drafts stay off.

### What stays off the page

Two filters run, and both have to pass.

The keyword filter reads the title, deck, and body. A match rejects the story. The phrases are:

- use of force, use-of-force, used force, excessive force, brutality, taser, pepper spray, officer-involved
- shooting, gunfire, gunshot, shot and killed, opened fire
- police pursuit, high-speed chase, car chase, police chase, pursued
- suspect, arrested, under arrest, taken into custody, charged with, indicted, indictment, convicted
- politics, political, partisan, campaign rally, on the ballot, election night

`cardiac arrest` and `discharged` do not match. `suspected` does not match `suspect`. The list lives in `EXCLUSION_RULES` in `lib/first-responders-day.ts`.

An automatic pick also has to read as a rescue, lifesaving help, a reunion, or a kindness or community moment. A budget item or a meeting agenda does not qualify even with the tag.

The editor exclude list is `exclude` in `data/first-responders-day.json`. Those slugs are left off even when they would otherwise qualify. A slug that is not a published story fails `npm run validate-stories` and the build.

A story about a shooting, a pursuit, a suspect, use of force, or politics cannot be pinned back on. A pin can keep a real first-responder story that the positive-phrase check would skip.

### How a story is chosen

Role groups are Firefighters, Police and deputies, EMS and flight crews, Dispatchers, and Search and rescue. A role tag wins. Otherwise the title and deck are scanned for the job. A passing mention in the body does not file the story, and "until firefighters arrived" does not make a neighbor's rescue a firefighter story. Each group shows up to six stories, best score first: a rescue or lifesaving act, then a reunion, then kindness. Pins from `roles` in the JSON file stay at the front and do not also appear in an automatic group. A group with no story shows an open card that links to `/submit`.

The state section uses the shared one-story picker in `lib/state-story-hub.ts`. Home state wins, then the rescue and kindness score, then the newest date, then `featured`, then a Top 5 rank. A state with no match shows an open card linking to `/submit`. One story can fill a state it lists in `alsoStates` when that state has nothing of its own.

To replace a state card, set `states` in `data/first-responders-day.json`. Keys are USPS codes, including `DC`. Values are story slugs. Leave a state out to keep the automatic pick.

```json
{
  "exclude": ["orlando-banana-hero"],
  "states": { "OH": "dayton-officer-mote" },
  "roles": {
    "fire": [],
    "police": ["dayton-officer-mote"],
    "ems": [],
    "dispatch": [],
    "search-and-rescue": []
  }
}
```

The pinned story has to be published, filed in that state (`state` or `alsoStates`), and clear the content filter. A bad pin or a bad exclude slug fails the build. The card says "Pinned" when a pin is in use.

`npm run first-responders-gaps` prints each role group and the states that are still open. The same open list is logged by `npm run validate-stories`. Open states do not fail the build.

The page is in the sitemap. A production deploy pings it through IndexNow with the other static pages. The homepage shows a banner from October 21 through October 29, using the same New York date as the edition line, every year, and only after a build during that window. `/topic/first-responders` links here all year. The hub URL itself does not change.

## First Babies of 2027 hub

`/first-babies-2027` gathers the first-baby stories hospitals and local newsrooms publish around New Year's Day. The page title on the hub is Welcome to the World: First Babies of 2027. Until stories exist, the page still builds and shows Check back on January 1, with a Daily Top 5 signup that links to `/subscribe`. The page stays noindex, and out of the sitemap, until at least five qualifying stories exist. After that it is indexable.

A story qualifies when it has the tag `first-baby-2027`, a date from 2027-01-01 through 2027-01-10 inclusive, `draft: false`, and `editorApproved: true`. US stories (`country: US`, or a story that carries a state) fill the state grid through the shared one-story picker in `lib/state-story-hub.ts`. Stories outside the United States fill Around the world. The daily batch should add `first-baby-2027` only to a real first-baby report from that window. Keep the other tags to the usual two to five from `lib/tags.ts`.

### Writing a first-baby story

These stories are about a newborn. Use only details the hospital or the outlet already published with the family's consent.

- First name only for the baby. Do not add a surname.
- Do not add parent surnames unless the outlet quoted the parents by name.
- Do not include a home street or address.
- Credit the hospital and the outlet. The outlet is `sourceName`. Name the hospital in the dek or the body.
- The image must be the hospital's or outlet's licensed photo, or an illustrative non-identifying image under the photo rules above. Do not use a photo of a different real baby and present it as this baby. Do not use a photo with an identifiable child's face unless that licensed photo is the one the hospital or outlet published for this story.

`npm run validate-stories` fails a `first-baby-2027` story whose title, dek, place, or body includes a street-address pattern such as a house number plus Street or Avenue.

### Pins

Editor pins live in `data/first-babies-2027.json`. Leave the lists empty to keep the automatic picks.

```json
{
  "exclude": [],
  "states": { "OH": "columbus-first-baby" },
  "world": ["dublin-first-baby"]
}
```

A state pin has to be a published qualifying US story filed in that state. A world pin has to be a published qualifying story from outside the United States. A bad pin fails the build. The card says Pinned when a pin is in use.

## World Kindness Day hub

`/world-kindness-day` stays up all year. World Kindness Day is November 13. The URL does not change. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

The hub is built from stories already in the archive. A story qualifies when it is about strangers helping, kids doing a kind thing, neighbors, a community act, or a person being kind to an animal. The kindness and neighbors tags count. So do food, coat, toy, meal, library, repair, garden, and cleanup tags. A volunteers tag by itself does not. A wildlife census, a zoo birth, or a mass hatchling release does not, unless the story is also tagged kindness or neighbors, or the lead is one animal being rescued, fostered, or adopted. Drafts stay off.

### What stays off the page

The news-break heavy-news filter reads the title, deck, body, and classroom fields. A match rejects the story. It catches violence, use of force, and politics, and it leaves "Library of Congress" and "Democratic Republic" alone. The list lives in `lib/news-break.ts`.

This hub also rejects a tragedy-centered headline. `died`, `death`, `killed`, `funeral`, and `tragic` in the title stay off. `tragic` and `was killed` in the deck stay off. A phone that "died" in the deck does not match. "One neighbor said" is a quote, not a neighbor story. "Gave birth" is not a gift.

The editor file is `data/world-kindness-day.json`.

```json
{
  "exclude": [],
  "states": {},
  "world": [],
  "kids": []
}
```

`exclude` drops a slug even when it would qualify. `states` pins one story to a USPS code, including `DC`. `world` pins stories filed outside the United States. `kids` pins kid-friendly stories. A pin cannot put back a story the content filter rejected. A bad pin or a bad exclude slug fails `npm run validate-stories` and the build. The card says "Pinned" when a pin is in use.

The state section uses the shared one-story picker in `lib/state-story-hub.ts`. Home state wins, then the kindness score, then the newest date. A state with no match shows an open card linking to `/submit`.

`npm run world-kindness-gaps` prints every state that still has no qualifying story. The same open list is logged by `npm run validate-stories`. Open states do not fail the build. The daily run can use that list to fill the gaps before November 13.

The page is in the sitemap. A production deploy pings it through IndexNow with the other static pages. `/topic/kindness` links here all year. The hub links to `/calendar/world-kindness-day`, and that calendar page links back here. The hub URL itself does not change.

### Homepage banner

The banner is eligible November 6 through November 14, America/Denver, every year, and only after a build during that window. The homepage shows one seasonal banner at a time, so the story of the day stays in view. The order for the overlapping November windows is:

- October 31 through November 5: the news-break banner
- November 6 through November 10, and November 12 through November 14: this banner
- November 11: Veterans Day
- November 15: 50 States of Thanks
- November 16 through November 23: Good News Table Talk
- November 24 through December 2: Giving Tuesday. Table Talk is still eligible through November 27 and does not stack on top of Giving Tuesday.

A banner that is the only one in season still shows. The rules live in `lib/homepage-banner.ts`. From November 30 through December 24, 2026, a slim Advent of Good News line can sit under that banner. It does not take the single slot, so Giving Tuesday still leads on December 1 and 2. From December 18 through December 23, 2026, the winter solstice hub takes the single slot and the Advent line still sits under it. See the next sections.

## December Advent of Good News

`/advent` redirects to `/advent/2026`. The calendar runs December 1 through December 24. Each door pairs one real archive story with one free kind act a family or a class can do that day. The acts are written in `lib/advent.ts`. They do not ask anyone to buy something or give money.

A door stays locked until that date in America/Denver. The door pages render on request, so the lock follows the clock and does not wait for the next deploy. The homepage line is still chosen at build time, like the other seasonal banners. A locked door is a teaser: no story, no kind act, `noindex`, and left out of the sitemap. An open door is a normal page with the headline, photo, kid summary, source, and act. `/advent/2026/print` is a one-page calendar. `/advent/2026/{day}/print` is the daily card. The daily card is `noindex` because the door page is the canonical URL.

The byline is `siteConfig.editor.name`. Do not put a personal name on these pages.

### Pin a story for a day

Edit `data/advent-2026.json`. Keys are the day numbers `"1"` through `"24"`, without a leading zero. Values are story slugs. Leave a day out to keep the automatic pick. An empty `pins` object means every day is automatic.

```json
{
  "pins": {
    "1": "your-story-slug"
  }
}
```

The story has to be published, `kidFriendly`, and clear of violence, politics, crime, and use of force. A pin cannot put a blocked story back. The same slug cannot be used on two doors. A bad pin fails `npm run validate-stories` and the build. The card says "Pinned" when a pin is in use.

On a day with no pin, the site picks an unused classroom story whose tags fit that day's act. The most specific acts choose first, so a rare theme is not lost to a broad one. A new story in the archive can change an unpinned day on the next deploy. Pin a day when the pick should stay put.

`npm run advent-gaps` lists every day that still has no editor pin, the act, the match score, and the story the automatic pick would use. A score of 0 is a weak match. Open days do not fail the build. The daily run can use that list to fill the gaps before December 1.

On a local dev server, add `?asOf=2026-12-10` to preview that Denver date. Production ignores the query.

The page is in the sitemap. A production deploy pings the open doors through IndexNow. `/kids`, the Kindness Challenge, and the Good News Calendar link here. Giving Tuesday and International Volunteer Day on the calendar link here too. The homepage line shows from November 30 through December 24, 2026, and then comes down. The doors stay up after that. From December 18 through December 23 the solstice banner has the single homepage slot. This line stays under it.

## Winter solstice: Longest Night, Brightest Stories

`/solstice` redirects to `/solstice/2026`. The page is the December 21, 2026 roundup. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

December 21, 2026 at 20:50 UTC is the solstice (1:50 p.m. Mountain Time). North of the equator that is the longest night. South of the equator it is the longest day. The page says that time because timeanddate, EarthSky, and the December solstice table agree on 20:50 UTC. Do not guess a different clock time.

Three sections are filled from stories already in the archive. Nothing is invented, and no new story file is required to publish the page.

- Where the night is longest: Norway, Sweden, Finland, Iceland, Denmark, Greenland, the Faroe Islands, Estonia, Latvia, Lithuania, Canada, the United Kingdom, and Ireland, plus a United States story filed in Alaska. Russia stays off. A UK story from Scotland is preferred when one qualifies.
- Where it's summer: Australia, New Zealand, South Africa, Argentina, Chile, Brazil, Uruguay, Peru, Bolivia, Paraguay, Mozambique, Namibia, Botswana, Madagascar, Fiji, and other South Pacific islands. Indonesia stays off. Northern Pacific islands stay off.
- Lights in the dark: light, lanterns, festivals of light, night skies, aurora, heat, winter coats, and other warmth, from any country. A story already used in a section above is not repeated.

The page prefers stories dated in 2026, then classroom stories, then a clear photo. Each section holds at most 12 stories. A geographic section uses one story per country when it can. Drafts stay off. The news-break heavy-news filter reads the title, deck, body, and classroom fields. A match rejects the story. It catches violence, use of force, and politics. A tragedy-centered headline stays off. A pin cannot put a blocked story back.

The country line counts the countries on the picks. Alaska counts as the United States.

### Pins

Editor pins live in `data/solstice-2026.json`. The committed file is empty:

```json
{
  "exclude": [],
  "longestNight": [],
  "summer": [],
  "lights": []
}
```

`exclude` drops a slug even when it would qualify. `longestNight`, `summer`, and `lights` pin stories to those sections, in the order listed. A pin has to be a published story that qualifies for that section and clears the content filter. The same slug cannot be pinned twice or pinned and excluded. A section takes at most 12 pins. A bad pin fails `npm run validate-stories` and the build. The card says "Pinned" when a pin is in use. Leave a list empty to keep the automatic pick.

`npm run solstice-gaps` prints how many stories each section has. A section under 6 is marked thin. The same note is logged by `npm run validate-stories`. A thin section does not fail the build. The daily world run can use that list to pin a fresh story before December 21.

The page is in the sitemap. A production deploy pings `/solstice/2026` through IndexNow. `/solstice` is only a redirect, so it stays out of the sitemap. `/world` links here all year. The homepage banner and the same callout on `/world` show from December 18 through December 23, 2026, America/Denver, and only after a build during that window. The Advent line and the Year in Review line can sit with it. They do not take its slot. The Readers' Choice line under the Story of the Day is also outside that slot. Voting stays open through December 29, so that line shows with this banner on December 18 through 23.

## Good News Year in Review

`/year-in-review` lists editions. `/year-in-review/2026` is the 2026 roundup. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

The page is on the site now so editors can read it. Until December 15, 2026, on the America/Denver clock, it sends `noindex`, stays out of the sitemap, and is not linked from the header, footer, or homepage. On that date it becomes indexable. The sitemap entry is added on the next build. The header link, footer link, and homepage banner show from December 15 through January 10, and they sit beside any other seasonal banner instead of replacing it. The banner rules for the other hubs still live in `lib/homepage-banner.ts`.

Open `/year-in-review/2026` or `/year-in-review/2026?preview=1` to read it early. The query does not change robots. `YEAR_IN_REVIEW_PREVIEW` in `lib/year-in-review.ts` forces the published chrome for a local look at the nav and banner. Leave it `false`. `npm run validate-stories` fails while it is `true`.

### How a story is picked

Picks come from published stories dated in that year. The month grid shows a month only when it has at least `YEAR_IN_REVIEW_MONTH_MINIMUM` qualifying stories (20). That count uses the same filter as the rest of the page. December is included once it reaches the minimum. It is not held back for being the current month. A thinner month stays off the grid. Its stories can still be picked for a state, a country, the classroom sheet, first responders, or animals. A state with no story keeps an open card that links to `/state/{slug}`. Nothing is invented. Stories are never backdated.

The month heading is "Month by month since daily publishing began." The one-line note names the first month that reaches the minimum and uses the site name from `site.config.ts`. The month is computed from the archive. Do not hardcode it.

The automatic score, highest first:

1. Story of the Day (`featured: true`).
2. Today's Top 5. Rank 1 outranks rank 5.
3. The world pick (`worldPick: true`), a smaller bonus.
4. A credited image. Published stories already have one, so this is a small bonus on every normal story.
5. Recency within the month. A story later in the month gets a few points. That bonus cannot pass a story of the day from earlier in the same month.
6. Cheers, a few points at most.

The classroom, first responder, and animal sections add points for a matching tag after that base score. The weights live in `YEAR_IN_REVIEW_SCORE` in `lib/year-in-review.ts`.

A story stays off the whole page when the news-break heavy-news filter matches. That list covers politics, shootings, and use of force, and it leaves "Library of Congress" and "Democratic Republic" alone. The roundup also rejects violence wording that list does not already name, including assault, murder, and guns. A pin cannot put a blocked story back.

The classroom section is stricter. The story has to be `kidFriendly`, with a read-aloud summary and discussion questions, and it has to clear the morning-announcement kid-safe check.

### Pins

Editor pins live in `data/year-in-review-2026.json`. The committed file is empty:

```json
{
  "exclude": [],
  "months": {},
  "states": {},
  "world": [],
  "kids": [],
  "firstResponders": [],
  "animals": []
}
```

`exclude` drops a slug even when it would qualify. `months` pins one story to a month key from `01` to `12`. The story's date has to fall in that month of 2026, and that month has to meet the minimum or the pin fails. `states` pins one story to a USPS code, including `DC`. The story has to be filed in that state and dated in 2026. `world` pins stories filed outside the United States. `kids` pins classroom stories. `firstResponders` pins stories that already qualify as first responder stories. `animals` pins stories in the animals category or with an animal or nature tag.

A bad pin, a duplicate slug, an unknown slug, or a pin on a month below the minimum fails `npm run validate-stories` and the build. The card says "Pinned" when a pin is in use.

`npm run year-in-review-gaps` prints the months on the page, the months below the minimum with their qualifying counts, and the states that still have no qualifying story. It also says whether the classroom, first responder, animal, and world sections are empty. The same list is logged by `npm run validate-stories`. Open states do not fail the build. The month list is not a list of holes to fill. Stories are never backdated.

The printable classroom sheet is the kids section. Printing hides the rest of the page. The newsletter block is the usual signup component.

### Good News by the Numbers

`/year-in-review/2026/numbers` is the press sheet of impact figures. The rows live in `data/numbers-2026.json`. Each row is a published 2026 story slug, one unit, the number, and a short phrase copied from that story's headline, deck, body, or classroom summary. The phrase has to appear verbatim, and the number has to appear in the phrase as digits. A phrase that says about, nearly, almost, roughly, or up to fails `npm run validate-stories`. A missing slug, a story outside 2026, or a story the year-in-review content filter rejects fails the same way.

The page groups rows by unit. A total is the sum of that unit only, labeled "at least N across X stories." X counts stories, so two figures from one story are one story. Different units are not added. The sheet is not a census. The CSV is `/year-in-review/2026/numbers.csv`.

The page uses the same December 15, 2026 America/Denver gate as the roundup. Until then it is readable, sends noindex, and stays out of the sitemap. The roundup and the press kit link it. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

## New Year: Midnight Around the World

`/new-year` redirects to `/new-year/2027`. The page follows local midnight west into January 1, 2027, from Kiritimati in the Line Islands (Pacific/Kiritimati, UTC+14) through New Zealand, Australia, Asia, Africa, Europe, South America, and North America, and on to Hawaii and American Samoa. The byline is `siteConfig.editor.name`. Do not put a personal name on this page.

Each time is computed from that stop's IANA time zone for January 1, 2027. Do not hardcode an offset. New Zealand is on NZDT in January, so Auckland is UTC+13, not UTC+12. The Mountain Time line uses America/Denver, which is MST that week.

Every story is already in the archive. Nothing is invented, and no new story file is required. A stop with no qualifying story is left off the page. The gap script names it. Drafts stay off. Russia and other conflict-zone countries stay off. The news-break heavy-news filter reads the title, deck, body, and classroom fields. A match rejects the story. It catches violence, use of force, shootings, and politics. A pin cannot put a blocked story back.

The timeline prefers a 2026 story, then a classroom story, then a clear people or moment photo. A story is not used twice on the page. US stops are limited to the state on that clock: New York, California, and Hawaii.

### The first good news of 2027

Below the timeline, the page lists published stories dated January 1, 2027, and January 2 as overflow. They are grouped by country, newest first. Before January 1 on the America/Denver calendar, that section says "Check back as midnight moves around the world."

The page is static, the same way the other archive hubs are. This site publishes on deploy and does not set a time-based ISR interval. The note is in `lib/http-cache.ts`. January 1 and January 2 stories are read from the archive at build time, so the daily publishing commit shows them on the next production deploy. No change to this page is required when those files land.

### Pins

Editor controls live in `data/new-year-2027.json`. The committed file is empty:

```json
{
  "exclude": [],
  "order": [],
  "pins": {}
}
```

`exclude` drops a slug even when it would qualify. `pins` maps a stop id to one story slug. The story has to be published, clear the content filter, and belong to that stop. `order` is empty for the computed westbound order. When it is set, it lists every stop id once, in the order the page should use. A bad pin, a duplicate, or an unknown slug fails `npm run validate-stories` and the build. The card says "Pinned" when a pin is in use. Leave the lists empty to keep the automatic pick.

`npm run new-year-gaps` prints every stop, the Mountain Time and UTC midnight, and the story it picked. A stop with no candidate is marked and listed under dropped stops. The same note is logged by `npm run validate-stories`. A dropped stop does not fail the build. Stories are never backdated to fill one.

The page is in the sitemap at `/new-year/2027`. `/new-year` is only a redirect, so it stays out of the sitemap. A production deploy pings `/new-year/2027` through IndexNow. `/world` links here all year. The homepage banner and the same callout on `/world` show from December 30, 2026 through January 2, 2027, America/Denver, and only after a build during that window. That window does not overlap the December 18–23 solstice banner, so each seasonal banner shows on its own days. If both were eligible, New Year would win. The Year in Review line can sit with this banner. It does not take this slot. Readers' Choice voting closes December 29, so that homepage line is down before this banner goes up. Advent ends December 24, before this window.

## Weekly Kindness Challenge

One page per Monday, at `/kindness-challenge` and `/kindness-challenge/YYYY-MM-DD`. The date is the Monday of that week, from the same helper as `/week`: `weekStart()` in `lib/weeks.ts`. The first page is the Monday of the launch week.

Curated challenges live in `data/kindness-challenges.json`. Each entry needs:

| Field | What to write |
| --- | --- |
| `week` | A Monday, `YYYY-MM-DD`. |
| `storySlug` | A published story with `kidFriendly: true`. The build rejects a slug that is missing, still a draft, or not marked for classrooms. |
| `challenge` | One short sentence. Free, safe, and something a child can do with people they already know. A thank-you note to a school custodian is the right size. Do not ask a child to knock on a stranger's door, to spend money, or to go anywhere alone. |
| `why` | One or two kid-friendly sentences tied to that story. Do not invent facts. |
| `school`, `home`, `neighborhood` | One easy way for each place. The neighborhood step stays with a grown-up the child lives with. |
| `teacherNote` | How a teacher runs it. Say not to collect a child's name, age, school, or email. |
| `shareText` | Spoiler-free. Describe the action, not the twist of the news story, and do not paste the story headline. |

`npm run validate-stories` and `npm run build` both check that every `storySlug` exists. The pages, the sitemap, and the IndexNow ping use the same list.

### What the daily run adds

After the new stories are in, see whether the next Monday needs an entry:

```bash
npm run next-kindness-challenge
```

The script prints the first Monday from launch that is not in the file. When the weeks already on the site are full, that Monday is the one after the published window, so you can prepare it before it goes live. Paste the JSON into `challenges` in `data/kindness-challenges.json`, then rewrite the sentences in your own words so they fit the story. Prefer a new `kidFriendly` story from the batch when one is a real fit. Otherwise use an older classroom story tagged `kindness`. Run the script again to confirm that Monday is no longer listed.

To pin the safe fallback without a rewrite:

```bash
npm run next-kindness-challenge -- --write
```

`--write` appends one entry. It does not replace a week that is already in the file. A rewritten entry is better. The stub is only there so a missed morning does not leave a hole.

### Fallback

If a Monday inside the published window has no curated entry, the page still builds. `pickFallbackStory()` in `lib/kindness.ts` chooses a published `kidFriendly` story tagged `kindness`, skipping stories already used by curated weeks when another one is free. If no classroom story has that tag, it uses any `kidFriendly` story. The action on that page comes from a fixed set of safe prompts. It does not invent details from the story. The window runs from launch week through eight Mondays after the current week.

Check the page before you commit. The challenge has to stay positive, and a teacher should be able to hand it to children about ages 6 to 12.

## Good News Holiday Break Pack

`/break` is the family pack for school holidays. It shows the edition that contains today's date in Denver (Mountain time), or the next edition when today falls between them. Each edition also has its own page, `/break/thanksgiving-2026` and `/break/winter-2026`. `/kindness-bingo` is the same bingo card on its own.

The edition list lives in `data/break-editions.ts`. To add one, copy an entry: a kebab-case `slug`, inclusive `start` and `end` (`YYYY-MM-DD`), and the title, description, and lede. Then add the same slug to `data/break-pins.ts` with empty `pins` and `exclude` arrays. The sitemap and IndexNow pick up the new slug from that list. Do not add a second homepage banner for the pack. The site already rotates seasonal banners.

Stories are chosen from published classroom stories (`kidFriendly`, with a read-aloud `kidSummary` and discussion questions). The filter also drops violence, injury, crime, politics, illness, and death, including a story that was marked for classrooms by mistake. Recent stories come first. Older classroom stories fill the pack only when the recent pool is short. A pack holds five to seven stories.

Pins and excludes, per edition:

```ts
"thanksgiving-2026": { pins: ["your-story-slug"], exclude: ["leave-this-out"] },
```

A pin is the story filename without `.md`. It has to be published, dated on or before the edition, and still pass the filter. A pin cannot put a blocked story back on the page. `exclude` drops a slug from that edition. Leave both arrays empty to keep the automatic pick.

Kindness Bingo acts live in `data/kindness-bingo.ts`. Each act is one short free kind thing a child can do with a grown-up. About a third set `storySlug` to a real classroom story, and the square links to it with "Inspired by". Do not invent a slug, and do not point an act at a story the break filter would reject. The card is shuffled in the browser. `?card=123` repeats that shuffle. Checked squares stay in the reader's browser. Do not add an account, a form that collects a child's name, or a server store for the card.

Family activity links are the array in `data/break-activities.ts`. Add a row only when that route already exists on `main`. `href: "latest-quiz"` points at the newest Good News Quiz. Set `editions` when a link belongs on one pack only, such as Table Talk on the Thanksgiving edition.


## Good News for Teens

`/teens` lists weeks, newest first. `/teens/YYYY-MM-DD` is one week. The date is the Monday of that week, from `weekStart()` in `lib/weeks.ts`, on the Denver edition calendar. The first page is launch week. A later Monday is not a page until that week has started.

The page is for readers about 13 to 18, student councils, Key Club, NHS, and teachers of older students. It is not the kids page and not the Friday classroom pack. Summaries are the published deck. A role line such as "High school students in Bend, Oregon" is added from words already in the headline or deck. Do not add a minor's name that the public headline and deck do not already use.

### How a story is picked

A published story is a candidate when it is not on the exclude list and it is not blocked, and it matches a teen tag or keyword:

- Tags: `students`, `youth-sports`, or `scholarships`.
- Keywords in the headline or deck: teen, teenager, high school, middle school, youth, or student. A school written as "Caldera High" counts as a high school. "High Country" does not.
- A `teen` or `high school` mention in the body also counts. The word "student" in the body alone does not.

Stories about kindergarten, preschool, elementary school, or grades 1 through 5 stay off, including when the word "students" is in the headline. A teen or high-school actor can stay on a story that also mentions a younger child.

The safety filter runs on the headline, deck, and body. A match stays off the page. Pins cannot override it.

| Block | Examples |
| --- | --- |
| violence | shooting, assault, weapon, war, use of force |
| crime | arrest, suspect, theft, convicted |
| death or injury | died, killed, cancer, injured, hospitalized. "No one was injured" does not count. |
| politics | election, party, congress, ballot |
| scandal | scandal, lawsuit, misconduct, bribe |
| self-harm | suicide, self-harm |
| gambling | gambling, betting, a casino night. A person's old job at a casino company does not count by itself. |
| substance | opioids, cannabis, vaping, drunken, overdose |

Each week shows at most six stories, highest score first. The score prefers a teen or high-school actor, then a student who built, raised, collected, or volunteered. Editor pins for that Monday come first.

If the week has fewer than three matches, the page fills toward three with recent matches from earlier weeks and labels them "From the recent archive." If there is still nothing, the page says so. It does not invent a story.

### Pins and excludes

`data/teens.json`:

```json
{
  "exclude": [],
  "weeks": {
    "2026-11-09": ["bend-pumpkin-smash"]
  }
}
```

| Field | What to write |
| --- | --- |
| `exclude` | Published slugs that stay off every teen week, including the archive fill. |
| `weeks` | Keys are Mondays on or after launch week. Each value is a list of published slugs to pin on that week, in order. |

A pin can add a safe story the keyword filter missed. A pin cannot add a blocked story, a draft, a missing slug, or a story dated after that Sunday. The same slug cannot be pinned and excluded. `npm run validate-stories` fails the build on a bad file.

The week page also builds "Your move" from a fixed list of free club ideas, two or three discussion prompts, and a plain-text and HTML newsletter. The newsletter credits this site and the original outlet and links back. Do not paste a source article into it.

### Service hours reflection

`/service-hours` is a printable log for volunteer or service-learning hours. Each teen week links to `/service-hours?week=YYYY-MM-DD`, which offers that week's stories in the dropdown. The student can also type a title.

The form stays in the browser (`localStorage`). Clear my data deletes that copy. There is no account, no email field, and no server submission. The page says the school or organization decides what counts. This site does not certify hours. A blank log is on the page for photocopying.
## Spanish weekly Top 5

8. Spanish edition. Do not translate a story inside the morning job, and do not call a translation API. Once a week, follow the next section. `npm run missing-spanish` lists weeks that do not have a Spanish file yet.

## Spanish weekly edition

`/es/buenas-noticias/{monday}` is five stories from that Monday-to-Sunday week, in Spanish, for families and classrooms. The date is the same Monday the English page uses at `/week/{monday}`. `/es/buenas-noticias` lists the editions. `/es` points there. The feed is `/es/rss.xml`.

The words live in a JSON file, one edition per week:

`data/es/buenas-noticias/2026-10-05.json`

```json
{
  "start": "2026-10-05",
  "stories": [
    {
      "slug": "ottawa-book-brigade",
      "headline": "Un titular en español",
      "summary": "Dos a cuatro oraciones. Los nombres, lugares y números salen de la nota en inglés.",
      "kidLine": "Una línea para leer en clase, solo si la historia ya tiene kidFriendly."
    }
  ]
}
```

The file needs exactly five stories. `headline` is the Spanish title. `summary` is two to four sentences. `kidLine` is one or two sentences, and only when that story already has `kidFriendly: true`. Leave it off otherwise. Do not put the source name in the file. The page reads `sourceName` and `sourceUrl` from the English story so the credit cannot drift. The city and state (or country) are read from the story too.

The page adds this note on its own, with the publication name from `site.config.ts`. Do not put a person's name in the file, the headline, or the summary as translator or editor:

> Resúmenes traducidos del inglés por el equipo de {name}. Las fuentes originales están en inglés.

### What the weekly run does

1. Run `npm run missing-spanish`. It prints each published week that has no Spanish file, and up to eight suggestions. A non-zero exit means a week is waiting. The build does not fail for that gap, so a morning story batch can still ship.
2. Pick five stories from that week. Order the suggestions the way the script does: kid-friendly first, then a story still marked `featured` (the story of the day), then `top5` from 1 to 5, then `worldPick`, then the most-cheered, then the newest. Homepage marks usually live on the current day only, so an older week often has kid-friendly as the durable signal. Drop anything violent, political, or upsetting, even when the ending is happy and even when `kidFriendly` is set. Do not force a quota of countries. If the top of the list is five versions of the same news, swap in the next suitable story.
3. Read the English story and its source. Write the headline and summary in neutral Latin American Spanish that a parent can read with a child. Keep names, places, and numbers as they are. Do not add a fact, a quote, or a happier ending. Do not call a paid translation API. The file is the translation.
4. The open week can be published before Sunday. The page says "hasta ahora" until that Monday rolls over, using the same Mountain Time week as `/week`. If a stronger suitable story is published later in the week, edit the same JSON file. The feed includes an edition as soon as the file exists, including the open week, because the file does not grow by itself.
5. Run `npm run validate-stories` and `npm run build`. Validation checks the Monday, the five slugs, the sentence counts, the kid line, and the feed. Commit the JSON file with the week's stories. The next deploy adds the page, the sitemap entry, and the IndexNow URL.


## Health & Tech

`health-tech` is displayed as "Health & Tech". It is for medical advances, longevity research with real human results, and technology that is already helping people. The bar is stricter than the other categories.

- Publish a result that is already helping people, or that a human trial has shown. A single mouse or cell study is out. So is a "could someday" claim, an IND clearance, a first dose whose safety and benefit are not yet known, or a trial that has not started.
- The source has to be highly respected: a major newsroom, a peer-reviewed journal, a university, or a public-health authority such as the NIH, FDA, or CDC. A company press release is not enough on its own.
- Skip a story that is essentially marketing for a product, a supplement, or a clinic. Skip anti-aging miracle claims.
- The summary has to say plainly what was shown and where the evidence stops. If survival was not measured, say so. If follow-up is short, or only a few patients have had the next step, say so.

## Good News Explainers

Explainers are evergreen guides, not news stories. They live in `explainers/`, one Markdown file per page. The filename is the slug. `explainers/how-honor-flights-work.md` becomes `/explainers/how-honor-flights-work`. The index is `/explainers`.

They are not in the RSS feeds or the news sitemap. They are in the main sitemap, and a production deploy includes them in the IndexNow ping. The byline is always the editorial team from `site.config.ts`. Do not put a person's name on an explainer.

```yaml
---
title: "How a community fridge works"
shortTitle: "Community fridges"
dek: "One or two sentences that say what the page explains."
date: "2026-10-24"
schema: Article
tags:
  - food-banks
  - food-rescue
keywords:
  - community fridge
kidSummary: "A short read-aloud version, about 60 to 110 words, with no invented facts."
safety:
  - "A practical caution a reader should see before they try this."
  - "Another caution. Two to six notes."
howToHelp:
  - label: "A national organization's real page"
    url: "https://example.org/help"
    kind: learn
sources:
  - label: "The page a fact in the body came from"
    url: "https://example.org/source"
draft: false
---
```

Use `schema: HowTo` only when the page is a real sequence of steps, and then add `steps` with a `name` and a `text` for each one. The page renders those steps and the HowTo structured data. A page that explains how something works, without a sequence a reader performs, stays `schema: Article` and does not get `steps`.

`howToHelp` uses the same `kind` values as a story: `donate`, `volunteer`, `thank`, or `learn`. Link only official sites of well-known national organizations, or a government page. Do not invent a local URL. Do not invent statistics. If you state a fact, link the source in the body and list that same URL under `sources`. Every `https` link in the body has to be in `sources` or `howToHelp`. Links to other explainers use a site path such as `/explainers/how-food-banks-rescue-food`.

The body is original prose under the front matter, at least 220 words, with `##` sections such as "What it is", "How it works", and "How to help". Write it in plain language. The safety notes and the kid summary are not part of that word count. They render in their own blocks.

### How archive linking works

A published story shows up in "Stories from the archive", and the story page shows "Learn how this works", when the story is not in `excludeStories` and any of these is true:

1. Its slug is listed in `includeStories`. Pins are shown first, in that order. This is the editor override. Use it when the wording of a real story does not contain the keyword.
2. A keyword of more than one word appears in the title or the deck.
3. Any keyword appears in the title or the deck, and the story shares a tag with the explainer.
4. A keyword of more than one word appears in the story body, and the story shares a tag.

Single words are not searched in the body, so a passing "foster" or "liver" does not attach the wrong guide. Image captions and credits are not searched. `excludeStories` always wins, including over a pin. A typo in either list fails validation, because the slug has to be a real story file. A pin has to be a published story.

The explainer page lists at most six stories. Pins take the first slots. The rest are the strongest automatic matches. A story page can still link the explainer when the story matches but did not make that six. The story page shows at most two explainers.

`tags` do a second job. On a topic hub such as `/topic/food-banks`, any explainer that lists that tag gets a "Learn how this works" link. Use the specific tags from `lib/tags.ts`. Do not add a broad tag only to collect more stories. Keywords plus a pin are the precise tools.

Pick a new explainer when the archive already has several stories about that kind of help. A topic with one clear story can still be a page if the story is really about that system, as with a community fridge. Do not add a guide for a topic the archive does not cover.

Set `draft: true` until the sources are checked. A draft is validated and left off the site. `date` is the day you published the explainer. Set `updated` when you change a fact. Run `npm run validate-stories` before you commit. The check fails if an explainer links no archive story, if a HowTo has no steps, or if the sitemap is missing the pages.

## Good News Calendar

`/calendar` is an evergreen list of kindness days, awareness dates, and other positive observances. It is not the same thing as `/on-this-day`, which is a page for every month and day in history. The calendar looks forward. Dates are computed in America/Denver, the same clock as the morning edition.

`/calendar/{slug}` is one observance: the description, the next date, up to four matching archive stories, free ways to take part, a classroom prompt, and the existing newsletter signup. `/calendar/good-news.ics` is a static calendar file. Readers can download it or subscribe to that address in a calendar app. There is no paid calendar service.

The footer, the kids page, and a small "Coming up" row on the homepage link here. The Story of the Day stays above that row.

### Add an observance

Edit `data/good-news-calendar.ts`. One object per observance. Do not add a date you are not sure is real. If a host announces the week fresh each year and there is no standing rule, leave it out.

- `slug` is kebab-case and becomes the URL.
- `name` is the public title. Do not put a personal name in the name, the description, the classroom line, or the take-part lines.
- `description` is one neutral sentence.
- `rule` is the date:
  - `{ type: "fixed", month: 11, day: 13 }` is November 13 every year. Add `endMonth` and `endDay` for a span in the same year, such as May 6 through May 12.
  - `{ type: "nthWeekday", month: 11, weekday: "thursday", n: 4 }` is the fourth Thursday of November. `days` is how many days the span lasts, counting the first day. Teacher Appreciation Week is the first Monday of May with `days: 5`.
  - `{ type: "lastWeekday", month: 4, weekday: "friday" }` is the last Friday of April.
  - `{ type: "nthWeekdayOffset", month: 11, weekday: "thursday", n: 4, offset: 5 }` is five days after the fourth Thursday of November. That is GivingTuesday. A negative offset walks backward. National Adoption Day is five days before that Thursday.
- `tags` are slugs from `lib/tags.ts`. They are how archive stories are matched. Add a tag there before you use it. Do not invent a story to fill a date.
- `keywords` are optional phrases. They match the title and the deck only, as whole words. Use them when a tag is too broad or a job word such as "nurse" is the real match.
- `kidFriendly` shows the kid-friendly marker. Set it only when the classroom prompt is a fit for ages about 6 to 12.
- `classroom` is one short prompt for a teacher. Every observance needs one, including the ones that are not kid-friendly.
- `takePart` is two to four free actions. No fee, no student email address, and no trip a child would take alone.
- `infoUrl` is optional. It has to be `https` and a page from the organization that keeps the date. `infoLabel` is the link text, such as "United Nations observances". Both fields go together.
- `hubs` links an existing hub. The ids are `veterans`, `giving`, `thanks`, `kindness`, `world-kindness`, `responders`, `neighbor`, and `advent`. `world-kindness` is `/world-kindness-day`. `advent` is `/advent/2026`. Do not add a hub path that this repo does not already serve.
- `storyFilter: "first-responders"` keeps the same exclusion rules as `/first-responders-day`. Use it only for that observance.

Skip elections, partisan dates, and observances whose point is a religious dispute. The byline stays the public masthead from `site.config.ts`.

A page still renders when the archive has no matching story. It is `noindex` until it has at least two. The sitemap and IndexNow include `/calendar` and only the observance pages that clear that line.

`npm run validate-stories` checks the rules, the known dates, the hub paths, and the sitemap split. `npm run calendar-coverage` lists observances in the next 60 days with fewer than two matching stories. Gaps do not fail the build. The daily run can use that list.

## Good news on this day

`/on-this-day` is a calendar. `/on-this-day/october-25` is one evergreen page. `/on-this-day/today` sends a reader to the page for the current date in America/Denver. The pages are static. Historical milestones live in `data/on-this-day.json`, not in a story file.

A day page shows three things:

- Verified milestones for that month and day, each with a year, a one- or two-sentence account, a one-sentence read-aloud line, and at least one source link.
- Two classroom questions.
- Archive stories whose publish date falls on that month and day in any year. If the archive has none, the page says so.

### Citation rule

Do not add a milestone you cannot verify. Open the source and check that it states the year and the facts you are about to write. If it does not, leave the entry out. Do not guess a date, a number, or a name.

Every citation has to be `https` and a specific page, not a homepage, on a reputable host. Use Britannica, NASA, the Smithsonian, the Library of Congress, the National Archives, the National Park Service, WHO, the United Nations, a university, a government site, a scientific journal, or a major newspaper. The host list is enforced in `lib/on-this-day-schema.ts`. Wikipedia can help you find a lead. It is not a citation. Do not cite it.

Skip war, battles, disasters, crimes, and anniversaries that are mostly about harm, even when something good came later. Keep the wording plain enough for a teacher to read with children about ages 6 to 12. The read-aloud line is one sentence. The account is one or two. The two prompts are questions.

October 25 through December 31 must keep two to four milestones each. Other days can be added the same way. A day with no file entry still has a page, with the archive stories and a short note.

```json
{
  "month": 12,
  "day": 17,
  "prompts": [
    "Why might a short first flight still matter years later?",
    "What is something hard your class could try, even if the first attempt is small?"
  ],
  "entries": [
    {
      "year": 1903,
      "text": "On December 17, 1903, at Kill Devil Hills, North Carolina, Wilbur and Orville Wright made the first sustained flights of a heavier-than-air machine under the pilot's control. Orville's first flight lasted 12 seconds, and Wilbur's longest flight that morning lasted 59 seconds.",
      "kidLine": "Two brothers flew the first powered airplane, and the longest flight that morning lasted 59 seconds.",
      "sources": [
        { "name": "Library of Congress", "url": "https://www.loc.gov/item/today-in-history/december-17/" }
      ]
    }
  ]
}
```

`updated` at the top of the file is the day the milestone list was last checked. `npm run validate-stories` rejects a bad year, a missing citation, a third sentence, a homepage link, a host that is not on the list, and a gap in the October 25 through December 31 window.
## Good Neighbor of the Month

The ballot is built from the month's archive. To force a story on, or to drop one the automatic pick included, edit `data/good-neighbor.json`. `pin` and `exclude` are slug lists for that `YYYY-MM`. A pinned story is dated in that month and already published. At most 12 pins. `winner` is optional and is used after the 25th. The README has the file shape and the storage flag for shared vote totals. Until that flag is set, readers cheer a favorite in the browser and nothing about them is stored.

## Kindness Ambassadors shoutouts

Classroom shoutouts are hand-written. Edit `data/kindness-ambassadors.json`. The file starts with an empty `months` array. Add a class only after a teacher sends a note. Do not invent a class.

Each class has `group`, `city`, `region`, and `act`. Publish the group name, the city, the state or country, and what the class did. Do not add a child's name, a photo, an email address, or a link. A month with no classes still has a page, shows "Be the first class featured," and stays out of the sitemap.

```json
{
  "months": [
    {
      "month": "2026-11",
      "classes": [
        {
          "group": "Group name",
          "city": "City",
          "region": "State or country",
          "act": "What the class did, in one or two sentences, with no children's names."
        }
      ]
    }
  ]
}
```

The signup and the weekly note both use `/submit`. `type=kindness-ambassadors` is the class signup. `type=kindness-ambassadors-report` is the note about what the class did. Both are emailed to the same mailbox as every other tip.

## Faith community bulletins

`/faith` is a weekly pack for people who edit a congregation newsletter, and for small-group and youth leaders. The tone stays non-sectarian. Do not add scripture, theology, or an endorsement of any tradition. The pages do not mention politics, crime, violence, disasters, or an illness with a bad outcome.

Weeks use the same Monday start as `/week`. A week gets a page at `/faith/{YYYY-MM-DD}` only when at least three stories pass the filter. The pack stops at five. Stories that fail the filter are not used to fill a short week.

A story is eligible when all of these are true:

- It is published and marked `kidFriendly`, with a read-aloud summary. That is the same gentle mark the classroom pages use.
- It also passes the morning-announcement block on crime, violence, politics, injury, and disasters.
- Its category is Community or Animals, or, in another category, it carries a core kindness, service, volunteer, neighbor, or animal tag from `lib/tags.ts`. A students tag or a farming tag is not enough on its own.
- It does not carry a denied tag (medical research, cancer support, public health, or a first-responder role) and its title, deck, and summary do not match the extra faith block in `lib/faith.ts` (scripture, worship, prayer, disaster, fire, or a bad medical outcome).

The weekly page builds four things from those stories. Do not hand-write them.

- A plain-text block and a simple HTML block, each with copy buttons. Every line credits the publication and the original newsroom, with links. The wording follows the terms page: summaries are ours, and the reporting belongs to the newsroom.
- A half-page insert for print.
- One service idea tied to a real how-to-help link. Volunteer, thank-you, and learn links come before a donate link. A donate link is not used as the ask. The line never asks for money for this publication.
- Two or three discussion prompts with no religious content. The first prompt stays "Who is a quiet helper in our community?"

The index shows a gratitude note from Thanksgiving through December 31, linking 50 States of Thanks (`/50-states-of-thanks`) and Giving Tuesday. There is no `/thanks` path and no `/advent` path in this repo, so the note does not link those. Do not add a homepage banner for this pack.

`/faith/rss.xml` lists finished weeks only, the same way `/week/rss.xml` leaves the open week out. The footer, the feeds page, the kids page, Good News Friday, morning announcements, and the "More free kits" list on the featured and widget pages link here.

## Gift the good news

`/gift` lets a reader give the free daily Top 5 to someone else. The buttons open the reader's own email app (`mailto:`) or text app (`sms:`), or copy the note. The recipient line is empty on purpose. The reader types the address in their own app. This site does not send the message, does not collect the friend's address, and does not add a paid service.

The note links to the existing signup page, `/subscribe`. Public pages do not use tracking parameters, so the gift link does not add one either. Do not append `utm_` or `ref`.

The printable card is one page, folded in half. The signup URL is printed as text. A QR code for that same URL is drawn at build time by `lib/qr.ts`. There is no QR package.

From November 20 through December 31 the page adds a holiday line. That line is only on `/gift`. Do not add a homepage banner.

The daily signup form, including the thank-you state, links to `/gift` with "Gift it to someone." The teacher list does not. The footer links here too. The byline stays the public masthead from `site.config.ts`.

## Workplace digest pins

`/workplace` builds a Monday-start week from stories already in the archive. The date in the URL is that Monday, America/Denver, the same key as `/week`. About five stories are chosen. Politics, violence, use of force, shootings, and heavy crime stay off. Kindness, community, animals, kid-friendly stories, and health breakthroughs are preferred when the week has them.

To force stories onto one week, edit `data/workplace-pins.json`. The key is the Monday (`YYYY-MM-DD`). The value is a list of story slugs, at most five, in the order they should lead the post. Leave a week out to keep the automatic pick. An empty object means every week is automatic.

```json
{
  "2026-10-19": ["kaukauna-community-fridge", "bauang-olive-ridley-nest"]
}
```

A pinned story has to be published, dated inside that Monday-Sunday week, and allowed by the workplace filter. A pin cannot put back a story the filter rejected. A bad pin fails `npm run validate-stories` and the build. The week page says "Pinned" on a story that came from the file. Automatic picks fill any open slots up to five. The lines in the Slack post are cut from each story's dek. Do not invent a sentence to fill a short week.
## Good News Wire

`/wire` republishes the headline, deck, and summary you write in the story file. It does not republish the source article or the photo. A story with `kidFriendly: true` is also in `/wire/kids/feed.xml`, using `kidSummary` rather than the adult body. State feeds live at `/wire/{state-slug}/feed.xml`.

A follow-up in `updates`, and a `correction`, is appended to the wire item so a publisher does not keep a stale summary. The photo is included only when `imageCredit` or `imageLicense` names the publication or its owner. Otherwise leave the picture off the wire. The credit line is generated. Do not add a person's name to it.

## SEO check

After a batch of stories, run `npm run seo:audit`. It reads the generated routes and reports broken links, missing images, metadata, canonical and hreflang tags, sitemap gaps, structured data, orphan pages, and the news sitemap. It does not rename URLs or write stories. Warnings about large feed JPEGs and the shared Spanish week intro are expected. See the README for the noindex rules and what the command treats as a failure.

## Standing and seasonal slots (approved Dec 6, 2026)

These slots are part of the daily story runs. The US run is the 3 AM America/Denver job that also writes the Top 5 morning email. The world run and the heroes run follow the Internet Archive step on every day they publish stories. Dates in this section are America/Denver.

A seasonal line is part of the email body. It does not bring back the old closing paragraph. See Top 5 email footer.

### Snow Angels (Dec 1 through Mar 15)

The US run, from Dec 1 through Mar 15: after any significant snowfall in the US, try to include one sourced story of neighbors, volunteers, students, plow or lineman crews, or first responders helping people through the snow. Add the tag `snow-angels` alongside the normal category and tags. Use a photo that fits the story (people shoveling or a cleared path, not an empty snowy street). Skip weather-death, crash, and outage-blame stories, and skip storms that caused deaths in the area unless the story is clearly about recovery help. Where a city runs a Snow Angels program (for example Pittsfield MA, Pittsburgh PA, Toledo OH), add its page as a `howToHelp` link (`kind: volunteer`). On a big-storm day, the closing section of the Top 5 email may end with: "**Snow Angels:** {one-line story}. Know a neighbor who shovels for others? Tell us: {the public /submit URL}". The host is `siteConfig.url` in `site.config.ts`. Verify every source before publishing. Use the Nucla CO article only if a second source confirms it.

### Internet Archive save (from Dec 6, 2026, ongoing)

Every run that publishes stories does this, including the US run, the world run, and the heroes run. The save is best-effort and never blocks a run.

After the new stories are published and pushed, request an Internet Archive snapshot of each new story's `sourceUrl`:

```bash
curl -s -o /dev/null -m 60 "https://web.archive.org/save/<sourceUrl>"
```

The save is free and needs no account. Space the requests a few seconds apart. When a request fails or times out, record the URL in the run log and continue the run. Do not save `howToHelp` links. Skip URLs behind a login.

### Big-city coverage (Dec 6, 2026 through Jan 31, 2027)

The US run, from Dec 6, 2026 through Jan 31, 2027.

Each day, at least one US story should come from a top-25 metro: NYC, LA, Chicago, Dallas–Fort Worth, Houston, Atlanta, Washington, Philadelphia, Miami, Phoenix, Boston, Riverside, SF Bay Area, Detroit, Seattle, Minneapolis, Tampa, San Diego, Denver, Baltimore, Orlando, Charlotte, St. Louis, San Antonio, Portland.

Through Jan 31, 2027, give extra weight to California, Texas, Florida, and New York. Target about 30 CA/TX/FL/NY stories a week combined, and a story from LA, Houston, Dallas, Miami, the SF Bay Area, or San Diego most days. Do not use Denver or Colorado Springs for this metro slot.

Keep the existing state rotation and the usual filters: good news only, no politics, no use of force or shootings, a verified original source link, and a photo that fits the story.

Use these pages only as discovery feeds, then link the original reporting for every story:

- LA: https://abc7.com/allgoodnews/ and https://www.cbsnews.com/losangeles/uplift/
- SF Bay Area: https://abc7news.com/tag/good-news/
- San Diego: https://www.nbcsandiego.com/tag/good-news/
- Dallas–Fort Worth: https://www.wfaa.com/section/good-news
- Houston: https://www.click2houston.com/topic/Good_News/ and https://www.khou.com/section/features
- Miami: https://www.nbcmiami.com/tag/good-news/ and https://www.cbsnews.com/miami/miami-proud/
- Tampa Bay: https://baynews9.com/fl/tampa/community/good-news
- Orlando: https://www.fox35orlando.com/tag/news/good-news-florida (irregular)
- NYC: https://abc7ny.com/feelgood/ (mixed national and local; check the dateline)

Some tag pages mix in old or syndicated national items. Check dates and datelines. Skip anything about crime, a shooting, or use of force even when it is tagged "good news."

On Jan 4, 2027, report the CA/TX/FL/NY count for the last 30 days in the run summary so Russ can see whether the gap is closing.

### Eight Nights of Light (Dec 7 through Dec 11, 2026)

The US run, from Dec 7 through Dec 11, 2026, closes the Top 5 email with the Eight Nights of Light slot. The header is "🕎 Eight Nights of Light — Night {N}". The slot is no more than 2 sentences: "Tonight is night {N} of Hanukkah. Tonight's light: {one-sentence summary of the story}. [Read it →]({story url}?utm_source=buttondown&utm_medium=email&utm_campaign=eight-nights-2026)". `{story url}` is `siteConfig.url` in `site.config.ts` plus the path below.

The stories, by morning:

- Mon Dec 7 (night 4): `/story/indianapolis-flock-lights`
- Tue Dec 8 (night 5): `/story/tyler-white-cane-day`
- Wed Dec 9 (night 6): `/story/atlanta-lions-lighthouse`
- Thu Dec 10 (night 7): `/story/cincinnati-light-the-night`
- Fri Dec 11 (night 8): `/story/lexington-county-cemetery`

On night 8, use: "The last candle is lit tonight. Hanukkah means 'dedication,' so our last light goes to two Lexington County congregations, one Lutheran and one AME, who rededicated a 200-year-old burial ground of enslaved people that had disappeared under brush." Keep the same read-it link, with the `eight-nights-2026` campaign parameters, on `/story/lexington-county-cemetery`.

Check that each story page returns 200 on the raw GitHub copy before use. Say "Happy Hanukkah" or "Chag sameach" only. Guardrails: no politics, no Middle East news, and no claims about religious practice beyond the dates and the meaning of the word. Russ posts nights 4 through 8 on X by hand. This run writes the email slot.

### Seven Days, Seven Principles (Dec 26, 2026 through Jan 1, 2027)

The US run, from Dec 26, 2026 through Jan 1, 2027, includes the Kwanzaa slot as item 5 of the Top 5 email. The header is "Kwanzaa, Day {n}: {Principle} ({meaning})". Write one sentence about the story, then "[Read it →]({URL}?utm_source=newsletter&utm_medium=email&utm_campaign=kwanzaa-2026)". `{URL}` is `siteConfig.url` in `site.config.ts` plus the path below.

Dec 26 also opens with: "Kwanzaa starts today. For seven days we'll pair each of its seven principles with a real story of neighbors living it."

The days:

- Dec 26, Day 1, Umoja (unity): `/story/denver-bandstand-beam`
- Dec 27, Day 2, Kujichagulia (self-determination): `/story/new-haven-worker-coop`
- Dec 28, Day 3, Ujima (collective work and responsibility): `/story/greer-rebuild-ramp`
- Dec 29, Day 4, Ujamaa (cooperative economics): `/story/birmingham-we-all-eat`
- Dec 30, Day 5, Nia (purpose): `/story/washington-woodson-home` (verify the Woodson/Negro History Week 1926 line before using it)
- Dec 31, Day 6, Kuumba (creativity): `/story/falls-church-culmore-mural`
- Jan 1, Day 7, Imani (faith): `/story/pikeville-one-church`

Alternates if a link fails: `/story/colorado-springs-dunlap-wall` or `/story/washington-noma-mural` (Kuumba), and `/story/richton-park-house-rebuild` (Ujima).

Use respectful, celebratory framing. No politics, and no claims about who celebrates or how. Do not describe anyone's race unless the story page does. On Jan 1, Imani goes as the second item, below the Resolutions lead (see Good News Resolutions 2027). Russ posts the Dec 26, Dec 29, and Jan 1 notes on X by hand. This run writes the email slot.

### Good News Resolutions 2027 (Jan 1, 2027, and the first weekday of each month in 2027)

The US run, on Jan 1, 2027, makes the Top 5 email the "12 Months of Good" edition.

- Subject (default, or Russ's pick): "12 small resolutions that help somebody else".
- Opening: "Happy New Year. Here are 12 resolutions for 2027, one a month, and every one comes from a real person we covered this year who already did it."
- Body: the 12 one-line resolutions below. Link each line to its story with `?utm_source=buttondown&utm_medium=email&utm_campaign=resolutions-2027`. The story URL is `siteConfig.url` in `site.config.ts` plus the path.
- Close: "Pick one. We'll bring the next one back at the start of each month, with fresh stories of people doing it."
- Forward line: "Know someone who makes a resolution list every year? Forward this one."
- Kwanzaa Day 7 (Imani) goes as the second item, below the Resolutions lead.

The 12 resolutions:

- January: Give blood once (January is National Blood Donor Month). A Hutchinson, KS couple entered the National Blood Donation Hall of Fame after 30+ years: he has given 102 gallons, she 92. `/story/hutchinson-blood-donors`
- February: Learn Hands-Only CPR (about 90 seconds of video). A Tuckerton, NJ vocational student learned CPR, and two days later helped a 3-week-old start breathing again. `/story/tuckerton-baby-cpr`
- March: Write three thank-you notes. A Utah gratitude drive's first two card-writing parties produced nearly 700 notes in a day. `/story/park-city-thank-you-cards`
- April: Join one cleanup (Earth Month). Delaware's 39th Coastal Cleanup pulled more than 3,800 pounds of litter. `/story/lewes-coastal-cleanup`
- May: Grow something to share. Neighbors and teens in Kansas City, KS planted 11 raised beds and a young orchard; residents take the produce as fast as it ripens. `/story/kck-raised-garden`
- June: Help a kid learn to swim (or learn yourself). All six Burlington, VT elementary schools now send fourth graders to swim lessons, and non-swimmers are passing deep-end tests. `/story/burlington-swim-program`
- July: Foster an animal for a few weeks. `/story/cambridge-guinea-pig-foster`. Use only this foster ask. Leave the guinea pig detail out of the email.
- August: Give away a box of books (back to school). A Hallsville, TX school has handed out 1,000 books through a vending machine students earn their way into. `/story/hallsville-book-vending`
- September: Learn 10 signs in sign language. Students in Beverley, Australia learn Auslan from pre-primary up, and have already taught everyday signs at a local lodge. `/story/beverley-auslan-lessons`
- October: Nominate someone who never gets thanked. A patient's family nominated an Oklahoma City hospital housekeeper for a Pay It 4Ward award, delivered on her floor. `/story/oklahoma-city-housekeeper`
- November: Pack meals with a group. 4,209 volunteers in Warsaw, IN, including 2,376 students, packed 1,124,712 meals. `/story/warsaw-meal-pack`
- December: Take a neighbor somewhere they can't get to. A St. Mary's County, MD woman rides about 2,000 miles a year giving older neighbors free trishaw rides to the market, the trail, and their grandkids. `/story/st-marys-trishaw`

On the first weekday of each month in 2027, add a two-line "This month's Good News Resolution" box to the Top 5 email. The first line is that month's action from the list above. The second line links the best matching published story from the last 45 days, or that month's 2026 story above if none fits. Verify the story page and its source before linking.

### Top 5 email footer (from Dec 6, 2026, ongoing)

Buttondown now adds the email footer itself, so the US run's Top 5 email body must not include the old "Forward this to a friend / Submit a story" closing paragraph. Leave out this paragraph: "Know someone who could use some good news? Forward this to a friend. Seen something wonderful in your town?" followed by a "Submit a story" link to the site homepage (`siteConfig.url` in `site.config.ts`).

End the body after the last story and its source line, then any seasonal closing this section names (Snow Angels on a big-storm day, Eight Nights of Light, or the Jan 1 resolutions close and its forward line). Leave off the trailing `---`. Buttondown adds the footer (subscribe link, personal referral link, and the fixed /submit link) from the newsletter footer setting.
