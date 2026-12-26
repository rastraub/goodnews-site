import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PrintButton } from "@/app/(site)/kids/print-button";
import { openGraphImage } from "@/lib/feed-image";
import {
  PEN_PALS_PATH,
  PEN_PALS_TEMPLATE_DESCRIPTION,
  PEN_PALS_TEMPLATE_PATH,
  PEN_PALS_TEMPLATE_TITLE,
  sharedPenPalStories,
} from "@/lib/pen-pals";
import { CLASSROOM_INDEX_PATH } from "@/lib/classroom-pack";
import { classroomJsonLd, listingMeta } from "@/lib/seo";
import { siteConfig } from "@/site.config";
import { PenPalLetter } from "../letter";

export const dynamic = "force-static";

const CRUMBS = [
  { name: "Today", path: "/" },
  { name: "Good News Friday", path: CLASSROOM_INDEX_PATH },
  { name: "Pen pals", path: PEN_PALS_PATH },
  { name: "Blank letter", path: PEN_PALS_TEMPLATE_PATH },
];

export function generateMetadata(): Metadata {
  const image = sharedPenPalStories().stories[0];
  return listingMeta({
    title: PEN_PALS_TEMPLATE_TITLE,
    description: PEN_PALS_TEMPLATE_DESCRIPTION,
    base: PEN_PALS_TEMPLATE_PATH,
    page: 1,
    total: 1,
    image: image ? openGraphImage(image) : undefined,
  });
}

export default function PenPalTemplatePage() {
  return (
    <div className="page-block">
      <JsonLd
        data={classroomJsonLd({
          name: PEN_PALS_TEMPLATE_TITLE,
          description: PEN_PALS_TEMPLATE_DESCRIPTION,
          path: PEN_PALS_TEMPLATE_PATH,
          crumbs: CRUMBS,
          resources: [{ name: PEN_PALS_TEMPLATE_TITLE, path: PEN_PALS_TEMPLATE_PATH }],
          learningResourceType: "activity",
          educationalLevel: "Grades K–8",
          timeRequired: "PT20M",
        })}
      />
      <div className="wrap page-hero no-print">
        <p className="crumbs">
          <Link href="/">Today</Link>
          <span aria-hidden="true">/</span>
          <Link href={CLASSROOM_INDEX_PATH}>Good News Friday</Link>
          <span aria-hidden="true">/</span>
          <Link href={PEN_PALS_PATH}>Pen pals</Link>
          <span aria-hidden="true">/</span>
          <span>Blank letter</span>
        </p>
        <p className="kicker">For teachers</p>
        <h1>A letter for any story.</h1>
        <p className="lede">
          Use this sheet when both classes have already picked a classroom story that is not on this month&apos;s list. Write the story&apos;s name, and a sentence about what happened, before you copy it. The same rules apply: first names only, and a teacher reads every letter before it goes.
        </p>
        <p className="byline" style={{ marginTop: 14 }}>
          By <Link href="/about#masthead">{siteConfig.editor.name}</Link>
        </p>
        <p className="link-pills">
          <Link href={PEN_PALS_PATH}>This month&apos;s stories</Link>
          <Link href="/kids">Classroom stories</Link>
        </p>
      </div>
      <div className="wrap">
        <PenPalLetter headline="A letter about a good-news story" storyLine />
        <div className="print-actions no-print">
          <PrintButton label="Print this letter" />
          <Link href={PEN_PALS_PATH}>This month&apos;s stories</Link>
        </div>
      </div>
    </div>
  );
}
