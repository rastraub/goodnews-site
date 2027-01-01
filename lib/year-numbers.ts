/**
 * 2026 Good News by the Numbers.
 *
 * `/year-in-review/2026/numbers` is a press sheet of impact figures copied
 * from stories in the archive. Nothing on the page is estimated or summed
 * across different units. The publish gate is the year-in-review gate.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { formatCount } from "./format";
import { placeLabel } from "./present";
import { absoluteUrl, publishedIso } from "./seo";
import { getPublishedStories, type Story } from "./stories";
import { yearInReviewBlockReason, yearInReviewEdition, yearInReviewPath } from "./year-in-review";
import { siteConfig } from "@/site.config";

export const YEAR_NUMBERS_YEAR = 2026;

const APPROXIMATE = /\b(?:about|around|roughly|nearly|almost|approximately|up to|just under)\b/i;

const entrySchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a story slug"),
    unit: z.string().trim().min(2).max(40),
    number: z.number().positive().finite(),
    phrase: z.string().trim().min(8).max(180),
  })
  .strict();

const fileSchema = z
  .object({
    year: z.literal(YEAR_NUMBERS_YEAR),
    entries: z.array(entrySchema).min(1),
  })
  .strict();

export type YearNumberEntry = z.infer<typeof entrySchema>;

export type YearNumberFact = YearNumberEntry & {
  title: string;
  place: string;
  date: string;
};

export type YearNumberGroup = {
  unit: string;
  id: string;
  facts: YearNumberFact[];
  /** Present only when every fact in the group uses this same unit. */
  total?: {
    number: number;
    stories: number;
    label: string;
  };
};

const UNIT_ORDER = [
  "people rescued",
  "animals rescued",
  "animals adopted",
  "animals released",
  "meals",
  "meal packs",
  "meal kits",
  "pounds of food",
  "turkeys given",
  "coats given",
  "toys given",
  "books given",
  "bikes given",
  "quilts given",
  "trees planted",
  "trees given",
  "volunteer hours",
  "dollars raised",
  "gallons of blood",
  "blood donations",
  "scholarships",
];

export function yearNumbersPath(year: number): string {
  return `${yearInReviewPath(year)}/numbers`;
}

export function yearNumbersCsvPath(year: number): string {
  return `${yearInReviewPath(year)}/numbers.csv`;
}

export function yearNumbersTitle(year: number): string {
  return `${year} Good News by the Numbers`;
}

export function yearNumbersDescription(year: number): string {
  return `Sourced impact counts from the ${year} archive. Each figure is quoted from its story. Totals add only identical units and are not a census.`;
}

export function yearNumbersCitation(year: number): string {
  return `${siteConfig.name}, ${year} Good News by the Numbers, ${siteConfig.domain}${yearNumbersPath(year)}`;
}

export function yearNumbersDataPath(year: number): string {
  return path.join(process.cwd(), "data", `numbers-${year}.json`);
}

/** Headline, deck, body, and classroom summary. Captions and credits stay out. */
export function yearNumberStoryText(story: Pick<Story, "title" | "shortTitle" | "dek" | "body" | "kidSummary">): string[] {
  return [story.title, story.shortTitle, story.dek, story.body, story.kidSummary].filter(
    (part): part is string => Boolean(part && part.trim()),
  );
}

export function numberAppears(phrase: string, number: number): boolean {
  if (!Number.isFinite(number) || number <= 0) return false;
  const tokens = phrase.replace(/,/g, "").match(/\d+(?:\.\d+)?/g) ?? [];
  const cents = Math.round(number * 100);
  return tokens.some((token) => {
    const parsed = Number(token);
    return Number.isFinite(parsed) && Math.round(parsed * 100) === cents;
  });
}

export function parseYearNumbers(value: unknown): YearNumberEntry[] {
  const result = fileSchema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Year numbers file: ${details}`);
  }
  return result.data.entries;
}

export function loadYearNumberEntries(year = YEAR_NUMBERS_YEAR): YearNumberEntry[] {
  const file = yearNumbersDataPath(year);
  if (!fs.existsSync(file)) throw new Error(`Missing ${path.relative(process.cwd(), file)}`);
  return parseYearNumbers(JSON.parse(fs.readFileSync(file, "utf8")));
}

export function yearNumberErrors(entries: YearNumberEntry[], stories: Story[]): string[] {
  const errors: string[] = [];
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const seen = new Set<string>();
  for (const [index, entry] of entries.entries()) {
    const where = `${entry.slug} (${entry.unit})`;
    const key = `${entry.slug}\0${entry.unit}\0${entry.phrase}`;
    if (seen.has(key)) errors.push(`${where}: duplicate phrase`);
    seen.add(key);
    if (APPROXIMATE.test(entry.phrase)) {
      errors.push(`${where}: phrase is an estimate or a ceiling`);
    }
    if (!numberAppears(entry.phrase, entry.number)) {
      errors.push(`${where}: ${entry.number} does not appear in the phrase`);
    }
    const story = bySlug.get(entry.slug);
    if (!story) {
      errors.push(`${where}: slug is not a published story`);
      continue;
    }
    if (!story.date.startsWith(String(YEAR_NUMBERS_YEAR))) {
      errors.push(`${where}: story date ${story.date} is not in ${YEAR_NUMBERS_YEAR}`);
    }
    const blocked = yearInReviewBlockReason(story);
    if (blocked) errors.push(`${where}: content filter matched “${blocked}”`);
    const text = yearNumberStoryText(story);
    if (!text.some((part) => part.includes(entry.phrase))) {
      errors.push(`${where}: phrase is not in the story: ${entry.phrase}`);
    }
    if (index > 500) errors.push("The numbers file is larger than the sheet allows");
  }
  return errors;
}

function sumNumbers(values: number[]): number {
  const cents = values.reduce((total, value) => total + Math.round(value * 100), 0);
  return cents / 100;
}

export function formatYearNumber(unit: string, number: number): string {
  if (unit === "dollars raised") {
    const cents = Math.round(number * 100);
    const hasCents = cents % 100 !== 0;
    return (cents / 100).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    });
  }
  const cents = Math.round(number * 100);
  if (cents % 100 === 0) return formatCount(cents / 100);
  return (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function yearNumberTotalLabel(unit: string, total: number, stories: number): string {
  const figure = formatYearNumber(unit, total);
  const storyLabel = stories === 1 ? "story" : "stories";
  return `at least ${figure} across ${stories} ${storyLabel}`;
}

function unitRank(unit: string): number {
  const index = UNIT_ORDER.indexOf(unit);
  return index === -1 ? UNIT_ORDER.length : index;
}

export function groupYearNumbers(entries: YearNumberEntry[], stories: Story[]): YearNumberGroup[] {
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const groups = new Map<string, YearNumberFact[]>();
  for (const entry of entries) {
    const story = bySlug.get(entry.slug);
    if (!story) continue;
    const fact: YearNumberFact = {
      ...entry,
      title: story.title,
      place: placeLabel(story),
      date: story.date,
    };
    const list = groups.get(entry.unit) ?? [];
    list.push(fact);
    groups.set(entry.unit, list);
  }
  return [...groups.entries()]
    .sort((a, b) => unitRank(a[0]) - unitRank(b[0]) || a[0].localeCompare(b[0]))
    .map(([unit, facts]) => {
      facts.sort((a, b) => b.number - a.number || a.slug.localeCompare(b.slug) || a.phrase.localeCompare(b.phrase));
      const sameUnit = facts.every((fact) => fact.unit === unit);
      const storyCount = new Set(facts.map((fact) => fact.slug)).size;
      const totalNumber = sumNumbers(facts.map((fact) => fact.number));
      return {
        unit,
        id: unit.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        facts,
        ...(sameUnit && facts.length > 0
          ? { total: { number: totalNumber, stories: storyCount, label: yearNumberTotalLabel(unit, totalNumber, storyCount) } }
          : {}),
      };
    });
}

export type YearNumbersSheet = {
  year: number;
  path: string;
  csvPath: string;
  title: string;
  description: string;
  citation: string;
  entries: YearNumberFact[];
  groups: YearNumberGroup[];
  latest?: string;
};

export function getYearNumbersSheet(year = YEAR_NUMBERS_YEAR, stories = getPublishedStories()): YearNumbersSheet {
  if (!yearInReviewEdition(year)) throw new Error(`${year} is not a year-in-review edition`);
  const entries = loadYearNumberEntries(year);
  const errors = yearNumberErrors(entries, stories);
  if (errors.length) throw new Error(`Year numbers:\n- ${errors.join("\n- ")}`);
  const groups = groupYearNumbers(entries, stories);
  const facts = groups.flatMap((group) => group.facts);
  const latest = facts.reduce<string | undefined>((current, fact) => {
    if (!current || fact.date > current) return fact.date;
    return current;
  }, undefined);
  return {
    year,
    path: yearNumbersPath(year),
    csvPath: yearNumbersCsvPath(year),
    title: yearNumbersTitle(year),
    description: yearNumbersDescription(year),
    citation: yearNumbersCitation(year),
    entries: facts,
    groups,
    latest,
  };
}

export function yearNumbersJsonLd(sheet: YearNumbersSheet) {
  const url = absoluteUrl(sheet.path);
  const yearUrl = absoluteUrl(yearInReviewPath(sheet.year));
  const image = absoluteUrl(`${sheet.path}/opengraph-image`);
  const crumbs = [
    { name: "Today", path: "/" },
    { name: "Year in Review", path: "/year-in-review" },
    { name: String(sheet.year), path: yearInReviewPath(sheet.year) },
    { name: "By the numbers", path: sheet.path },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        "@id": `${url}#dataset`,
        name: sheet.title,
        description: sheet.description,
        url,
        creator: { "@id": `${siteConfig.url}/#editorial-team` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        ...(sheet.latest ? { dateModified: publishedIso(sheet.latest) } : {}),
        temporalCoverage: String(sheet.year),
        spatialCoverage: "Places named in the sourced stories",
        isAccessibleForFree: true,
        measurementTechnique:
          "Each figure is a number copied from one published story, with the phrase that states it. Totals add figures only when they share one unit. This is not a census and it does not extrapolate.",
        distribution: {
          "@type": "DataDownload",
          encodingFormat: "text/csv",
          contentUrl: absoluteUrl(sheet.csvPath),
        },
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: sheet.title,
        name: sheet.title,
        description: sheet.description,
        url,
        mainEntityOfPage: url,
        image,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        isPartOf: { "@id": `${yearUrl}#article` },
        publisher: { "@id": `${siteConfig.url}/#organization` },
        author: {
          "@type": "Organization",
          name: siteConfig.editor.name,
          url: absoluteUrl("/about#masthead"),
        },
        ...(sheet.latest ? { datePublished: publishedIso(sheet.latest), dateModified: publishedIso(sheet.latest) } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(crumb.path),
        })),
      },
    ],
  };
}

function csvCell(value: string | number | undefined): string {
  if (value === undefined || value === "") return "";
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

function csvRow(cells: (string | number | undefined)[]): string {
  return cells.map((cell) => csvCell(cell)).join(",");
}

const CSV_HEADER = ["record_type", "unit", "number", "stories", "slug", "place", "story_date", "phrase", "story_url"];

export function renderYearNumbersCsv(sheet: YearNumbersSheet): string {
  const lines = [
    csvRow(CSV_HEADER),
    csvRow([
      "note",
      "methodology",
      "",
      "",
      "",
      "",
      "",
      `Each fact row copies one number from a ${sheet.year} story in the ${siteConfig.name} archive. The phrase is the story's own wording. A unit_total row adds that unit only. Do not add different units together. This is not a census, and a phrase that says more than is counted at the number it states.`,
    ]),
    csvRow([
      "note",
      "sources",
      "",
      "",
      "",
      "",
      "",
      `The original report is linked on each story page. story_url points at the ${siteConfig.name} story, not at the original outlet.`,
    ]),
  ];
  for (const group of sheet.groups) {
    if (group.total) {
      lines.push(
        csvRow([
          "unit_total",
          group.unit,
          group.total.number,
          group.total.stories,
          "",
          "",
          "",
          group.total.label,
          "",
        ]),
      );
    }
    for (const fact of group.facts) {
      lines.push(
        csvRow([
          "fact",
          fact.unit,
          fact.number,
          "",
          fact.slug,
          fact.place,
          fact.date,
          fact.phrase,
          absoluteUrl(`/story/${fact.slug}`),
        ]),
      );
    }
  }
  return `${lines.join("\n")}\n`;
}
