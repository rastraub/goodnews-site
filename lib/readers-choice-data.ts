/**
 * Finalists, the editor file, and file-store totals for Readers' Choice.
 * Upstash is read only by the API route, so a page render stays off the network.
 */
import fs from "fs";
import path from "path";
import { z } from "zod";
import { publicCounts, readFileCounts, voteMode } from "./good-neighbor-store";
import { placeLabel } from "./present";
import {
  READERS_CHOICE_BADGE,
  READERS_CHOICE_BALLOT_KEY,
  READERS_CHOICE_FINALISTS,
  READERS_CHOICE_PATH,
  READERS_CHOICE_YEAR,
  oneLineSummary,
  rankReadersChoice,
  readersChoiceDay,
  readersChoicePublicPhase,
  selectReadersChoiceFinalists,
  type ReadersChoiceEditorConfig,
  type ReadersChoicePhase,
} from "./readers-choice";
import { getPublishedStories, type Story } from "./stories";
import { getYearInReview } from "./year-in-review";

const CONFIG_PATH = path.join(process.cwd(), "data", `readers-choice-${READERS_CHOICE_YEAR}.json`);

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const configSchema = z
  .object({
    pin: z.array(slug).max(READERS_CHOICE_FINALISTS),
    exclude: z.array(slug),
    winner: slug.optional(),
  })
  .strict();

export type ReadersChoiceCard = {
  slug: string;
  title: string;
  summary: string;
  place: string;
  image: string;
  imageAlt: string;
  imageTreatment: "none" | "warm";
  date: string;
  sourceName: string;
};

export type ReadersChoiceMark = {
  href: string;
  label: string;
  /** Ask the vote API. The build-time tally does not name this story yet. */
  live: boolean;
};

let cachedFinalists: ReadersChoiceCard[] | undefined;
let cachedWinner: string | undefined;

export function loadReadersChoiceEditorConfig(): ReadersChoiceEditorConfig {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Missing ${path.relative(process.cwd(), CONFIG_PATH)}`);
  }
  const parsed = configSchema.safeParse(JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")));
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Readers' Choice config: ${details}`);
  }
  return parsed.data;
}

function toCard(story: Story): ReadersChoiceCard {
  return {
    slug: story.slug,
    title: story.title,
    summary: oneLineSummary(story.dek),
    place: placeLabel(story),
    image: story.image,
    imageAlt: story.imageAlt,
    imageTreatment: story.imageTreatment,
    date: story.date,
    sourceName: story.sourceName,
  };
}

export function getReadersChoiceFinalists(): { finalists: ReadersChoiceCard[]; editorWinner?: string } {
  if (process.env.NODE_ENV === "production" && cachedFinalists) {
    return { finalists: cachedFinalists, editorWinner: cachedWinner };
  }
  const config = loadReadersChoiceEditorConfig();
  const review = getYearInReview(READERS_CHOICE_YEAR);
  const selected = selectReadersChoiceFinalists(
    getPublishedStories(),
    {
      monthPicks: review.months.map((month) => month.story),
      listed: review.stories,
    },
    config,
    READERS_CHOICE_YEAR,
  );
  if (selected.errors.length) {
    throw new Error(`Readers' Choice config:\n- ${selected.errors.join("\n- ")}`);
  }
  if (selected.finalists.length !== READERS_CHOICE_FINALISTS) {
    throw new Error(
      `Readers' Choice needs ${READERS_CHOICE_FINALISTS} finalists and found ${selected.finalists.length}.`,
    );
  }
  const finalists = selected.finalists
    .map((story) => toCard(story))
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  cachedFinalists = finalists;
  cachedWinner = config.winner;
  return { finalists, editorWinner: config.winner };
}

export function readersChoiceFileCounts(finalists: { slug: string }[]): Record<string, number> {
  if (voteMode() !== "file") return {};
  return publicCounts(
    readFileCounts(READERS_CHOICE_BALLOT_KEY),
    finalists.map((item) => item.slug),
  );
}

export function readersChoiceStandings(day: string): {
  finalists: ReadersChoiceCard[];
  editorWinner?: string;
  phase: ReadersChoicePhase;
  winner?: string;
  ranking: string[];
  votesEnabled: boolean;
} {
  const { finalists, editorWinner } = getReadersChoiceFinalists();
  const phase = readersChoicePublicPhase(day);
  const counts = phase === "results" ? readersChoiceFileCounts(finalists) : {};
  const ranked = rankReadersChoice(finalists, counts, { phase, editorWinner });
  return {
    finalists,
    editorWinner,
    phase,
    winner: ranked.winner,
    ranking: ranked.ranking,
    votesEnabled: voteMode() !== "off",
  };
}

/**
 * Badge for one story. Before results day the client asks the API, which
 * follows the clock, so a static story page can grow the badge on December 31
 * without a new HTML bake. The server draws it itself once the file tally
 * or the editor winner names this story.
 */
export function readersChoiceMarkFor(slug: string, now = new Date()): ReadersChoiceMark | undefined {
  const { finalists, editorWinner } = getReadersChoiceFinalists();
  if (!finalists.some((item) => item.slug === slug)) return undefined;
  const phase = readersChoicePublicPhase(readersChoiceDay(now));
  const mark = { href: READERS_CHOICE_PATH, label: READERS_CHOICE_BADGE };
  if (phase !== "results") return { ...mark, live: true };
  const ranked = rankReadersChoice(finalists, readersChoiceFileCounts(finalists), { phase, editorWinner });
  if (ranked.winner === slug) return { ...mark, live: false };
  if (ranked.winner) return undefined;
  if (voteMode() === "off") return undefined;
  return { ...mark, live: true };
}
