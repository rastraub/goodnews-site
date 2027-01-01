import type { Metadata } from "next";
import Link from "next/link";
import { HundredPrintButton } from "@/components/hundred-print-button";
import { JsonLd } from "@/components/json-ld";
import { ListenControls } from "@/components/listen-controls";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import {
  getHundredGoodThings,
  GOOD_THING_GROUP_SIZE,
  HUNDRED_GOOD_THINGS_DESCRIPTION,
  HUNDRED_GOOD_THINGS_PATH,
  HUNDRED_GOOD_THINGS_TITLE,
  placeCountCopy,
  type GoodThing,
} from "@/lib/hundred-good-things";
import { kidListSegments, listenCardId } from "@/lib/listen-text";
import { MORNING_ANNOUNCEMENTS_PATH } from "@/lib/morning-announcements";
import { classroomJsonLd, pageAlternates, xHandle } from "@/lib/seo";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: HUNDRED_GOOD_THINGS_TITLE,
  description: HUNDRED_GOOD_THINGS_DESCRIPTION,
  authors: [{ name: siteConfig.editor.name, url: "/about#masthead" }],
  alternates: pageAlternates(HUNDRED_GOOD_THINGS_PATH),
  openGraph: {
    title: HUNDRED_GOOD_THINGS_TITLE,
    description: HUNDRED_GOOD_THINGS_DESCRIPTION,
    url: HUNDRED_GOOD_THINGS_PATH,
  },
  twitter: {
    card: "summary_large_image",
    site: xHandle(),
    title: HUNDRED_GOOD_THINGS_TITLE,
    description: HUNDRED_GOOD_THINGS_DESCRIPTION,
  },
};

export default function HundredGoodThingsPage() {
  const list = getHundredGoodThings();
  const coverage = placeCountCopy(list.stateCodes, list.countryCodes);

  return (
    <div className="page-block hundred-page">
      <JsonLd
        data={classroomJsonLd({
          name: HUNDRED_GOOD_THINGS_TITLE,
          description: HUNDRED_GOOD_THINGS_DESCRIPTION,
          path: HUNDRED_GOOD_THINGS_PATH,
          crumbs: [
            { name: "Today", path: "/" },
            { name: "Good News Friday", path: CLASSROOM_INDEX_PATH },
            { name: "100 good things", path: HUNDRED_GOOD_THINGS_PATH },
          ],
          resources: list.items.map((item) => ({ name: item.title, path: `/story/${item.slug}` })),
          learningResourceType: "collection of activities",
          educationalLevel: "Kindergarten through grade 8",
          timeRequired: "PT20M",
          listLimit: list.items.length,
        })}
      />

      <div className="wrap page-hero no-print">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <span aria-hidden="true">/</span>
          <span>100 good things</span>
        </p>
        <p className="kicker">100th day of school</p>
        <h1>100 good things.</h1>
        <p className="lede">
          Schools in the United States usually mark the 100th day of school between late January and mid-February. Each school picks its own date. This page is {list.items.length} classroom stories from the archive, in {list.groups.length} groups of {GOOD_THING_GROUP_SIZE}. Read one group a day for the ten school days before that date.
        </p>
        <p className="lede" style={{ marginTop: 12 }}>
          {coverage} Each line is the classroom summary already published on that story. {siteConfig.name} did not write a new one.
        </p>
        <p className="byline" style={{ marginTop: 18 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="link-pills">
          <a href="#stories">The 100 stories</a>
          <a href="#checklist">Checklist</a>
          <a href="#favorite-k2">K–2 sheet</a>
          <a href="#favorite-upper">Grades 3–8</a>
          <a href="#kind-grid">100 kind things</a>
          <a href="#teachers">Teacher notes</a>
          <Link href="/kids">Kids section</Link>
          <Link href="/kids/print">Story of the day</Link>
          <Link href={MORNING_ANNOUNCEMENTS_PATH}>Morning announcements</Link>
        </p>
      </div>

      <div className="wrap no-print" id="teachers">
        <section className="classroom-box">
          <h2>For teachers</h2>
          <p>
            This page is for an adult to read with a class. The ten groups are ten days. On each day, read the ten summaries aloud, then open a story when the class wants the report it came from.
          </p>
          <p>
            Read aloud is on each group. The same control is on{" "}
            <Link href="/kids/print">the story of the day</Link> and in{" "}
            <Link href={MORNING_ANNOUNCEMENTS_PATH}>morning announcements</Link>.
          </p>
          <p>
            Print the checklist, one favorite sheet, and the kindness grid. Students write and draw on paper. Nothing on this page asks for a name, a photo, or an email, and nothing a student writes is sent to {siteConfig.name}.
          </p>
          <p>Stay with the summary the class just heard. Do not add a fact that is not in it. The source under each line is the original report.</p>
        </section>
      </div>

      <div className="wrap no-print" id="stories">
        {list.groups.map((group) => (
          <section key={group.id} id={group.id} className="hundred-group">
            <h2>
              Day {group.day}. {group.title}
            </h2>
            <p className="teacher-note">
              School day {group.day} of 10. Read these {group.items.length} summaries. Each one links to its story.
            </p>
            <ListenControls
              className="listen-bar"
              label={`Read day ${group.day} aloud`}
              groupLabel={`Read ${group.title} aloud`}
              segments={kidListSegments(group.items.map((item) => ({ slug: item.slug, title: item.title, kidSummary: item.line })))}
            />
            <ol className="hundred-list">
              {group.items.map((item) => (
                <StoryLine key={item.slug} item={item} />
              ))}
            </ol>
          </section>
        ))}
      </div>

      <div className="wrap hundred-printables" id="printables">
        <div className="no-print hundred-print-tools">
          <h2>Pages to print</h2>
          <p>Use one button to print that page. A plain print from the browser prints all four.</p>
          <p className="link-pills">
            <HundredPrintButton sheet="checklist" label="Print the checklist" />
            <HundredPrintButton sheet="k2" label="Print the K–2 sheet" />
            <HundredPrintButton sheet="upper" label="Print the grades 3–8 sheet" />
            <HundredPrintButton sheet="grid" label="Print the kindness grid" />
          </p>
        </div>

        <section className="hundred-sheet is-checklist print-sheet" id="checklist">
          <p className="kicker">100th day of school</p>
          <h2>We read it!</h2>
          <p className="teacher-note">
            Check the box after the class reads the summary. Ten stories a day, for ten school days. {coverage}
          </p>
          {list.groups.map((group) => (
            <div key={group.id}>
              <h3>
                Day {group.day}. {group.title}
              </h3>
              <ol className="hundred-checks">
                {group.items.map((item) => (
                  <CheckLine key={item.slug} item={item} />
                ))}
              </ol>
            </div>
          ))}
        </section>

        <section className="hundred-sheet is-k2 print-sheet" id="favorite-k2">
          <p className="kicker">Kindergarten through grade 2</p>
          <h2>My favorite of the 100</h2>
          <p>Draw the story you liked most. Then finish the sentence. Use what the class read.</p>
          <p className="hundred-prompt">The story I liked most was</p>
          <WritingLines count={1} />
          <p className="hundred-prompt">Draw it here</p>
          <div className="hundred-draw" />
          <p className="hundred-prompt">I liked it because</p>
          <WritingLines count={2} />
        </section>

        <section className="hundred-sheet is-upper print-sheet" id="favorite-upper">
          <p className="kicker">Grades 3 through 8</p>
          <h2>My favorite of the 100</h2>
          <p>Short answers. Stay with the story the class read. Do not add a fact that was not in it.</p>
          <p className="hundred-prompt">The story I liked most was</p>
          <WritingLines count={2} />
          <p className="hundred-prompt">What happened in that story</p>
          <WritingLines count={3} />
          <p className="hundred-prompt">Why it is good news</p>
          <WritingLines count={3} />
          <p className="hundred-prompt">One kind thing this story makes me think about</p>
          <WritingLines count={2} />
        </section>

        <section className="hundred-sheet is-grid print-sheet" id="kind-grid">
          <p className="kicker">For the class</p>
          <h2>100 kind things our class can do</h2>
          <p>Write one small kind thing in each box. Free things, at school, with people the class already knows. This page does not collect what you write.</p>
          <ol className="hundred-kind-grid">
            {Array.from({ length: list.items.length }, (_, index) => (
              <li key={index}>
                <span>{index + 1}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function StoryLine({ item }: { item: GoodThing }) {
  return (
    <li id={listenCardId(item.slug)}>
      <p className="hundred-kicker">
        {item.number}. {item.place}
        {item.pinned ? " · Pinned" : ""}
      </p>
      <p className="hundred-line-link">
        <Link href={`/story/${item.slug}`}>{item.line}</Link>
      </p>
      <p className="hundred-meta">
        <Link href={`/story/${item.slug}`}>{item.title}</Link>
        {" · "}
        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
          Source: {item.sourceName}
        </a>
      </p>
    </li>
  );
}

function CheckLine({ item }: { item: GoodThing }) {
  return (
    <li className="hundred-check-item">
      <span className="hundred-box" aria-hidden="true" />
      <span>
        <span className="hundred-check-label">We read it!</span>
        <Link href={`/story/${item.slug}`}>{item.line}</Link>
        <span className="hundred-meta">
          {item.number}. {item.place} · {item.sourceName}
        </span>
      </span>
    </li>
  );
}

function WritingLines({ count }: { count: number }) {
  return (
    <div className="hundred-lines">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="hundred-write" />
      ))}
    </div>
  );
}
