import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { openGraphImage } from "@/lib/feed-image";
import { formatStoryDate } from "@/lib/format";
import { placeLabel } from "@/lib/present";
import {
  PEN_PALS_DESCRIPTION,
  PEN_PALS_PATH,
  PEN_PALS_TEMPLATE_PATH,
  PEN_PALS_TITLE,
  penPalSheetPath,
  sharedPenPalStories,
} from "@/lib/pen-pals";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import { classroomJsonLd, listingMeta } from "@/lib/seo";
import { siteConfig } from "@/site.config";

export const dynamic = "force-static";

const CRUMBS = [
  { name: "Today", path: "/" },
  { name: "Good News Friday", path: CLASSROOM_INDEX_PATH },
  { name: "Pen pals", path: PEN_PALS_PATH },
];

export function generateMetadata(): Metadata {
  const share = sharedPenPalStories();
  const image = share.stories[0];
  return listingMeta({
    title: PEN_PALS_TITLE,
    description: PEN_PALS_DESCRIPTION,
    base: PEN_PALS_PATH,
    page: 1,
    total: 1,
    image: image ? openGraphImage(image) : undefined,
  });
}

export default function PenPalsPage() {
  const share = sharedPenPalStories();
  const resources = share.stories.map((story) => ({
    name: story.title,
    path: penPalSheetPath(story.slug),
  }));

  return (
    <div className="page-block">
      <JsonLd
        data={classroomJsonLd({
          name: PEN_PALS_TITLE,
          description: PEN_PALS_DESCRIPTION,
          path: PEN_PALS_PATH,
          crumbs: CRUMBS,
          resources,
          learningResourceType: "collection of activities",
          itemLearningResourceType: "worksheet",
          educationalLevel: "Grades K–8",
          timeRequired: "PT20M",
        })}
      />
      <div className="wrap page-hero">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <span aria-hidden="true">/</span>
          <span>Pen pals</span>
        </p>
        <p className="kicker">For teachers</p>
        <h1>Good News Pen Pals.</h1>
        <p className="lede">
          Two classes, in different towns, states, or countries, read the same positive story and trade letters. You find the other class through people you already know. {siteConfig.name} does not match classes, and this page does not ask for a student name, a teacher name, an email address, or a school.
        </p>
        <p className="byline" style={{ marginTop: 14 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="link-pills">
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <Link href="/kids">Classroom stories</Link>
          <Link href={PEN_PALS_TEMPLATE_PATH}>Blank letter</Link>
          <a href="#stories">This month&apos;s stories</a>
          <a href="#safety">Teacher safety</a>
        </p>
      </div>
      <div className="wrap prose-page" style={{ paddingBottom: 48 }}>
        <h2>How it works</h2>
        <ol>
          <li>Pick a story from this week.</li>
          <li>Each class reads it.</li>
          <li>Students write a letter using the template.</li>
          <li>Teachers mail or scan-and-email the letters to each other.</li>
        </ol>
        <p>
          The list below is this month, newest first, so a story from this week is at the top. Both classes should use the same story. If your class already chose a different classroom story, print the{" "}
          <Link href={PEN_PALS_TEMPLATE_PATH}>blank letter</Link> and write that story&apos;s name on it.
        </p>

        <h2 id="stories">This month&apos;s shared stories</h2>
        <p>
          {share.stories.length
            ? `${share.monthLabel}. Each story already has a short summary a teacher can read aloud. Open the letter sheet to print it.`
            : "Classroom stories show up here after they are marked for a class to read aloud."}
          {share.filledFromEarlier
            ? " This month has fewer than three classroom stories so far, so an earlier one is included."
            : ""}
        </p>
        {share.stories.length ? (
          <ul className="pen-pal-list">
            {share.stories.map((story) => (
              <li key={story.slug}>
                <p className="kicker">
                  {placeLabel(story)} · {formatStoryDate(story.date)}
                </p>
                <h3>
                  <Link href={`/story/${story.slug}`}>{story.title}</Link>
                </h3>
                <p className="pen-pal-links">
                  <Link href={`/story/${story.slug}`}>Read the story</Link>
                  <Link href={penPalSheetPath(story.slug)}>Print the letter sheet</Link>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p>
            No classroom story is ready for this month yet. The <Link href={PEN_PALS_TEMPLATE_PATH}>blank letter</Link> still works with a story you already read in class.
          </p>
        )}

        <section className="classroom-box">
          <h2>Grades K–2 and grades 3–8</h2>
          <p>
            <strong>Grades K–2.</strong> Read the story aloud. Students draw a picture in the box and tell you one thing they want the other class to know. You can write their words on the lines.
          </p>
          <p>
            <strong>Grades 3–8.</strong> Students write a short paragraph that answers one or more of the three prompts. They can add a drawing if they want.
          </p>
        </section>

        <section className="classroom-box" id="safety">
          <h2>Teacher safety</h2>
          <ul>
            <li>Students use first names only.</li>
            <li>The return address is the school, never a home address.</li>
            <li>A teacher reads every letter before it is mailed or emailed.</li>
            <li>Do not include photos of students unless the school has already given permission.</li>
            <li>Follow your school&apos;s policy for student work that leaves the building.</li>
          </ul>
        </section>

        <h2>Ideas for finding a partner class</h2>
        <p>
          {siteConfig.name} does not keep a directory of classes and does not introduce teachers. Ask someone you already know.
        </p>
        <ul>
          <li>A colleague in another school</li>
          <li>Another class in your district</li>
          <li>A school in a sister city</li>
          <li>A teacher community you already belong to</li>
        </ul>
      </div>
    </div>
  );
}
