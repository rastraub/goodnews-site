/**
 * Weekly Good News Crossword.
 *
 * One kid grid and one adult grid for each Monday-start week, keyed by the
 * ISO week (2027-w01). Stories are grouped Monday through Sunday in
 * America/Denver, the same calendar as /week.
 *
 * Answers come only from words already written in a story title or summary
 * (the dek). Clues reuse that same text with the answer blanked, and each
 * clue links to its story. The same ISO week always builds the same grids.
 * A week that cannot fill a valid grid uses the previous week instead.
 */
import { isUnsuitableText } from "./morning-announcements";
import { isHeavyNews } from "./news-break";
import { getPublishedStories, type Story } from "./stories";
import { stateName } from "./states";
import {
  MAX_PRERENDERED_WEEKS,
  addDays,
  formatWeekRange,
  launchWeekStart,
  mountainDay,
  parseIsoDate,
  weekStart,
} from "./weeks";
import { siteConfig } from "@/site.config";

export const CROSSWORD_INDEX_PATH = "/crossword";
export const CROSSWORD_INDEX_TITLE = "Good News Crossword";
export const CROSSWORD_INDEX_DESCRIPTION =
  "A weekly crossword made from that week's verified good news. Kid and adult grids, clues that link to the stories, and a printable copy with the answer key.";
export const CROSSWORD_PRINT_URL = `${siteConfig.domain}/crossword`;

export const CROSSWORD_LEVELS = ["kid", "adult"] as const;
export type CrosswordLevel = (typeof CROSSWORD_LEVELS)[number];

export type CrosswordSource = {
  slug: string;
  title: string;
  dek: string;
  date: string;
  city: string;
  country: string;
  state?: string;
  kidFriendly?: boolean;
  kidWord?: string;
  draft?: boolean;
};

export type CrosswordCell = {
  black: boolean;
  letter: string;
  number: number | null;
};

export type CrosswordEntry = {
  number: number;
  direction: "across" | "down";
  answer: string;
  clue: string;
  row: number;
  col: number;
  storySlug: string;
  storyTitle: string;
  storyPath: string;
};

export type CrosswordPuzzle = {
  level: CrosswordLevel;
  week: string;
  start: string;
  end: string;
  path: string;
  size: number;
  grid: CrosswordCell[][];
  entries: CrosswordEntry[];
  across: CrosswordEntry[];
  down: CrosswordEntry[];
};

export type CrosswordWeek = {
  week: string;
  start: string;
  end: string;
  path: string;
  inProgress: boolean;
  rangeLabel: string;
  title: string;
  heading: string;
  description: string;
  requestedWeek: string;
  sourceWeek: string;
  fallback: boolean;
  latest: string;
  kid: CrosswordPuzzle;
  adult: CrosswordPuzzle;
};

type Candidate = {
  letters: string;
  display: string;
  kind: "place" | "animal" | "vocab" | "noun";
  story: CrosswordSource;
  clue: string;
  score: number;
};

type Placed = {
  letters: string;
  row: number;
  col: number;
  dir: "across" | "down";
  candidate: Candidate;
};

const STOP_WORDS = new Set([
  "ALL", "ANY", "ARE", "ABOUT", "AFTER", "AGAIN", "ALSO", "BACK", "BEEN", "BEFORE", "BEING", "BOTH",
  "CAN", "DAY", "DID", "FAR", "FOR",
  "CAME", "COME", "COULD", "DOES", "DONE", "DOWN", "EACH", "EVEN", "EVER",
  "FIRST", "FROM", "GAVE", "GIVE", "GIVEN", "GOES", "GONE", "HAD", "HAS", "HAVE",
  "HER", "HERE", "HIM", "HIS", "INTO", "ITS", "JUST", "KEEP", "KEPT", "KNOW",
  "LAST", "LIKE", "MADE", "MAKE", "MANY", "MORE", "MOST", "MUCH", "MUST",
  "NEAR", "NEW", "NEXT", "NOW", "OFF", "OLD", "ONCE", "ONLY", "OPEN", "OUR", "OUT", "OVER", "OWN",
  "READY", "SAID", "SAME", "SAW", "SEE", "SHE",
  "SOME", "STILL", "SUCH", "TAKE", "TAKEN", "THAN", "THAT", "THEIR", "THEM",
  "THEN", "THERE", "THESE", "THEY", "THIS", "THOSE", "THREE", "THROUGH", "TRY",
  "TOO", "UNDER", "UNTIL", "UPON", "USE", "USED", "VERY", "VIA", "WANT", "WAS", "WAY", "WERE", "WHAT", "WHEN",
  "WHERE", "WHICH", "WHILE", "WHO", "WHOM", "WILL", "WITH", "WOULD", "YEAR",
  "YEARS", "YOUR",
]);

const EXTRA_BLOCK =
  /^(?:kill|kills|killer|killers|dead|death|die|dies|dying|gun|guns|gunman|bomb|bombs|bombing|war|wars|hate|hated|nazi|nazis|rape|raped|rapes|suicide|suicides|assault|assaulted|stab|stabbed|stabbing|shoot|shooting|shot|shots|blood|bloody|weapon|weapons|politics|political|politician|politicians|election|elections|ballot|ballots|congress|senate|senator|senators|violence|violent|crime|crimes|criminal|criminals|abuse|abused|abusive|hell|damn|damned)$/i;

const ANIMALS = new Set([
  "BEAR", "BEARS", "BIRD", "BIRDS", "CALF", "CALVES", "CAT", "CATS", "COW",
  "COWS", "CRANE", "CRANES", "DEER", "DOG", "DOGS", "DOLPHIN", "DOLPHINS",
  "DONKEY", "DONKEYS", "DUCK", "DUCKS", "EAGLE", "EAGLES", "ELEPHANT",
  "ELEPHANTS", "FAWN", "FOX", "FOXES", "FROG", "FROGS", "GOAT", "GOATS",
  "GOOSE", "HAWK", "HAWKS", "HORSE", "HORSES", "LAMB", "LAMBS", "LION",
  "LIONS", "MANATEE", "MANATEES", "MOOSE", "MOUSE", "OTTER", "OTTERS", "OWL",
  "OWLS", "PANDA", "PANDAS", "PENGUIN", "PENGUINS", "PIG", "PIGS", "PONY",
  "PONIES", "PUP", "PUPS", "PUPPY", "RABBIT", "RABBITS", "SEAL", "SEALS",
  "SHARK", "SHARKS", "SHEEP", "SWAN", "SWANS", "TIGER", "TIGERS", "TURTLE",
  "TURTLES", "WHALE", "WHALES", "WOLF", "WOLVES", "ZEBRA", "ZEBRAS",
]);

const LEVEL_SPEC = {
  kid: { minSize: 7, maxSize: 9, minWords: 6, maxWords: 10, minLen: 3, maxLen: 7 },
  adult: { minSize: 11, maxSize: 13, minWords: 10, maxWords: 16, minLen: 4, maxLen: 10 },
} as const;

export function crosswordPath(week: string, level?: CrosswordLevel): string {
  const path = `${CROSSWORD_INDEX_PATH}/${week}`;
  return level ? `${path}?level=${level}` : path;
}

export function isCrosswordLevel(value: string | undefined | null): value is CrosswordLevel {
  return value === "kid" || value === "adult";
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const next = items.slice();
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    const current = next[index];
    next[index] = next[swap] as T;
    next[swap] = current as T;
  }
  return next;
}

/** ISO week id for the Monday-start week that contains `iso`. */
export function isoWeekId(iso: string): string {
  const monday = weekStart(iso);
  const thursday = addDays(monday, 3);
  const year = Number(thursday.slice(0, 4));
  const jan4 = `${year}-01-04`;
  const week1 = weekStart(jan4);
  const start = parseIsoDate(week1);
  const here = parseIsoDate(monday);
  if (!start || !here) throw new Error(`Bad ISO week for ${iso}`);
  const startUtc = Date.UTC(start.y, start.m - 1, start.d);
  const hereUtc = Date.UTC(here.y, here.m - 1, here.d);
  const week = Math.round((hereUtc - startUtc) / 86400000 / 7) + 1;
  return `${year}-w${String(week).padStart(2, "0")}`;
}

export function parseIsoWeekId(value: string): { week: string; start: string } | undefined {
  const match = /^(\d{4})-w(\d{2})$/i.exec(value.trim());
  if (!match) return undefined;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return undefined;
  const week1 = weekStart(`${year}-01-04`);
  const start = addDays(week1, (week - 1) * 7);
  if (isoWeekId(start) !== `${year}-w${String(week).padStart(2, "0")}`) return undefined;
  return { week: `${year}-w${String(week).padStart(2, "0")}`, start };
}

export function currentIsoWeek(today = mountainDay()): string {
  return isoWeekId(today);
}

function blockedWord(letters: string): boolean {
  if (EXTRA_BLOCK.test(letters)) return true;
  if (isUnsuitableText(letters)) return true;
  return isHeavyNews({ slug: "crossword-word", title: letters, dek: letters });
}

function lettersOf(raw: string): string | undefined {
  const trimmed = raw.trim().replace(/'s$/i, "");
  if (!/^[A-Za-z]+(?:[-'][A-Za-z]+)*$/.test(trimmed)) return undefined;
  const letters = trimmed.replace(/[-']/g, "").toUpperCase();
  if (!/^[A-Z]+$/.test(letters)) return undefined;
  return letters;
}

function appearsIn(text: string, letters: string): boolean {
  const pattern = new RegExp(`(?:^|[^A-Za-z])${letters.split("").join("[-']?")}(?:[^A-Za-z]|$)`, "i");
  return pattern.test(text);
}

function appearsCapitalized(text: string, letters: string): boolean {
  const pattern = new RegExp(`(?:^|[^A-Za-z])(${letters.split("").join("[-']?")})(?:[^A-Za-z]|$)`, "g");
  for (const match of text.matchAll(pattern)) {
    const token = match[1] ?? "";
    if (token && token[0] === token[0]?.toUpperCase() && token.slice(1) === token.slice(1).toLowerCase()) return true;
    if (token && token === token.toUpperCase() && token.length <= 4) return true;
  }
  return false;
}

function storyText(story: CrosswordSource): string {
  return `${story.title}\n${story.dek}`;
}

function blankAnswer(text: string, letters: string): string {
  const pattern = new RegExp(letters.split("").join("[-']?"), "ig");
  return text.replace(pattern, "______").replace(/\s+/g, " ").trim();
}

function sentenceWithAnswer(text: string, letters: string): string {
  const parts = text.split(/(?<=[.!?])\s+/);
  return parts.find((part) => appearsIn(part, letters)) ?? text;
}

function shortenClue(clue: string, kid: boolean): string {
  const limit = kid ? 100 : 150;
  if (clue.length <= limit) return clue;
  const blank = clue.indexOf("______");
  if (blank < 0) return clue.slice(0, limit).replace(/\s+\S*$/, "").trim();
  let start = Math.max(0, blank - 36);
  let end = Math.min(clue.length, blank + 6 + 48);
  if (start > 0) {
    const space = clue.indexOf(" ", start);
    if (space >= 0 && space < blank) start = space + 1;
  }
  if (end < clue.length) {
    const space = clue.lastIndexOf(" ", end);
    if (space > blank + 6) end = space;
  }
  return clue.slice(start, end).trim();
}

function clueFromStory(story: CrosswordSource, letters: string, kid: boolean): string | undefined {
  const titleHas = appearsIn(story.title, letters);
  const dekHas = appearsIn(story.dek, letters);
  if (!titleHas && !dekHas) return undefined;
  const source = sentenceWithAnswer(titleHas ? story.title : story.dek, letters);
  const clue = shortenClue(blankAnswer(source, letters), kid);
  if (!clue || clue === source || appearsIn(clue, letters)) return undefined;
  if (clue.replace(/[_?\s.…]/g, "").length < 8) return undefined;
  return clue;
}

function kindFor(letters: string, story: CrosswordSource): Candidate["kind"] {
  const city = lettersOf(story.city);
  const state = story.country === "US" ? lettersOf(stateName(story.state)) : undefined;
  if (city === letters || state === letters) return "place";
  if (ANIMALS.has(letters)) return "animal";
  if (story.kidWord && lettersOf(story.kidWord) === letters) return "vocab";
  return "noun";
}

function scoreCandidate(kind: Candidate["kind"], letters: string, level: CrosswordLevel): number {
  const kindScore = { place: 8, animal: 7, vocab: 6, noun: 3 }[kind];
  const lengthScore = level === "kid" ? (letters.length <= 5 ? 4 : 1) : letters.length;
  return kindScore + lengthScore;
}

function tokensFrom(text: string): string[] {
  return text.split(/[^A-Za-z'-]+/).filter(Boolean);
}

export function crosswordCandidates(stories: readonly CrosswordSource[], level: CrosswordLevel): Candidate[] {
  const spec = LEVEL_SPEC[level];
  const found: Candidate[] = [];
  const seen = new Set<string>();
  const pool = level === "kid" ? stories.filter((story) => story.kidFriendly) : stories;
  const source = pool.length ? pool : stories;
  for (const story of source) {
    if (story.draft) continue;
    const text = storyText(story);
    const rawTokens = [
      ...tokensFrom(story.title),
      ...tokensFrom(story.dek),
      story.city,
      story.country === "US" ? stateName(story.state) : "",
      story.kidWord ?? "",
    ];
    for (const raw of rawTokens) {
      const letters = lettersOf(raw);
      if (!letters) continue;
      if (letters.length < spec.minLen || letters.length > spec.maxLen) continue;
      if (STOP_WORDS.has(letters) || blockedWord(letters)) continue;
      if (!appearsIn(text, letters)) continue;
      const kind = kindFor(letters, story);
      if (letters.length === 3 && kind === "noun") continue;
      if (kind === "noun" && !appearsCapitalized(text, letters)) continue;
      if (level === "kid" && /[QXZ]/.test(letters) && kind === "noun") continue;
      const key = `${letters}|${story.slug}`;
      if (seen.has(letters) || seen.has(key)) continue;
      const clue = clueFromStory(story, letters, level === "kid");
      if (!clue) continue;
      seen.add(letters);
      seen.add(key);
      found.push({
        letters,
        display: raw.trim(),
        kind,
        story,
        clue,
        score: scoreCandidate(kind, letters, level),
      });
    }
  }
  const letterScore = (letters: string) => {
    let score = 0;
    for (const other of found) {
      if (other.letters === letters) continue;
      if ([...letters].some((letter) => other.letters.includes(letter))) score += 1;
    }
    return score;
  };
  return found
    .map((item) => ({ ...item, score: item.score + Math.min(12, letterScore(item.letters)) }))
    .sort((a, b) => b.score - a.score || a.letters.localeCompare(b.letters) || a.story.slug.localeCompare(b.story.slug));
}

function emptyWork(size: number): (string | null)[][] {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => null));
}

function inBounds(size: number, row: number, col: number): boolean {
  return row >= 0 && col >= 0 && row < size && col < size;
}

function canPlace(
  grid: (string | null)[][],
  letters: string,
  row: number,
  col: number,
  dir: "across" | "down",
  requireCross: boolean,
): number {
  const size = grid.length;
  const dr = dir === "down" ? 1 : 0;
  const dc = dir === "across" ? 1 : 0;
  const beforeR = row - dr;
  const beforeC = col - dc;
  if (inBounds(size, beforeR, beforeC) && grid[beforeR]?.[beforeC]) return -1;
  const afterR = row + dr * letters.length;
  const afterC = col + dc * letters.length;
  if (inBounds(size, afterR, afterC) && grid[afterR]?.[afterC]) return -1;
  if (grid[row]?.[col]) {
    let run = 0;
    let r = row;
    let c = col;
    while (inBounds(size, r, c) && grid[r]?.[c]) {
      run += 1;
      r += dr;
      c += dc;
    }
    if (run > 1) return -1;
  }
  let crosses = 0;
  for (let index = 0; index < letters.length; index += 1) {
    const r = row + dr * index;
    const c = col + dc * index;
    if (!inBounds(size, r, c)) return -1;
    const existing = grid[r]?.[c];
    if (existing) {
      if (existing !== letters[index]) return -1;
      crosses += 1;
      continue;
    }
    if (dir === "across") {
      if ((inBounds(size, r - 1, c) && grid[r - 1]?.[c]) || (inBounds(size, r + 1, c) && grid[r + 1]?.[c])) return -1;
    } else if ((inBounds(size, r, c - 1) && grid[r]?.[c - 1]) || (inBounds(size, r, c + 1) && grid[r]?.[c + 1])) {
      return -1;
    }
  }
  if (requireCross && crosses === 0) return -1;
  if (crosses === letters.length) return -1;
  return crosses;
}

function stamp(grid: (string | null)[][], letters: string, row: number, col: number, dir: "across" | "down") {
  const dr = dir === "down" ? 1 : 0;
  const dc = dir === "across" ? 1 : 0;
  for (let index = 0; index < letters.length; index += 1) {
    const line = grid[row + dr * index];
    if (line) line[col + dc * index] = letters[index] ?? null;
  }
}

function tryPlace(
  grid: (string | null)[][],
  candidate: Candidate,
  placed: readonly Placed[],
  rng: () => number,
): Placed | undefined {
  const options: { row: number; col: number; dir: "across" | "down"; crosses: number }[] = [];
  for (const other of placed) {
    for (let i = 0; i < other.letters.length; i += 1) {
      for (let j = 0; j < candidate.letters.length; j += 1) {
        if (other.letters[i] !== candidate.letters[j]) continue;
        const dir = other.dir === "across" ? "down" : "across";
        const row = other.dir === "across" ? other.row - j : other.row + i;
        const col = other.dir === "across" ? other.col + i : other.col - j;
        const crosses = canPlace(grid, candidate.letters, row, col, dir, true);
        if (crosses > 0) options.push({ row, col, dir, crosses });
      }
    }
  }
  if (!options.length) return undefined;
  options.sort((a, b) => b.crosses - a.crosses || a.row - b.row || a.col - b.col || a.dir.localeCompare(b.dir));
  const top = options.filter((option) => option.crosses === options[0]?.crosses);
  const pick = top[Math.floor(rng() * top.length)] ?? options[0];
  if (!pick) return undefined;
  stamp(grid, candidate.letters, pick.row, pick.col, pick.dir);
  return { letters: candidate.letters, row: pick.row, col: pick.col, dir: pick.dir, candidate };
}

function boundingBox(grid: (string | null)[][]): { minR: number; maxR: number; minC: number; maxC: number } | undefined {
  let minR = grid.length;
  let minC = grid.length;
  let maxR = -1;
  let maxC = -1;
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < (grid[row]?.length ?? 0); col += 1) {
      if (!grid[row]?.[col]) continue;
      if (row < minR) minR = row;
      if (col < minC) minC = col;
      if (row > maxR) maxR = row;
      if (col > maxC) maxC = col;
    }
  }
  if (maxR < 0) return undefined;
  return { minR, maxR, minC, maxC };
}

function cropAndPad(grid: (string | null)[][], minSize: number, maxSize: number): (string | null)[][] | undefined {
  const box = boundingBox(grid);
  if (!box) return undefined;
  const height = box.maxR - box.minR + 1;
  const width = box.maxC - box.minC + 1;
  if (height > maxSize || width > maxSize) return undefined;
  const size = Math.max(height, width, minSize);
  if (size > maxSize) return undefined;
  const top = Math.floor((size - height) / 2);
  const left = Math.floor((size - width) / 2);
  const next = emptyWork(size);
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const line = next[top + row];
      if (line) line[left + col] = grid[box.minR + row]?.[box.minC + col] ?? null;
    }
  }
  return next;
}

function numberGrid(grid: (string | null)[][]): { cells: CrosswordCell[][]; starts: Map<string, number> } {
  const size = grid.length;
  const cells: CrosswordCell[][] = [];
  const starts = new Map<string, number>();
  let number = 1;
  for (let row = 0; row < size; row += 1) {
    const line: CrosswordCell[] = [];
    for (let col = 0; col < size; col += 1) {
      const letter = grid[row]?.[col] ?? null;
      if (!letter) {
        line.push({ black: true, letter: "", number: null });
        continue;
      }
      const leftBlack = col === 0 || !grid[row]?.[col - 1];
      const rightLetter = Boolean(grid[row]?.[col + 1]);
      const upBlack = row === 0 || !grid[row - 1]?.[col];
      const downLetter = Boolean(grid[row + 1]?.[col]);
      const startsAcross = leftBlack && rightLetter;
      const startsDown = upBlack && downLetter;
      const assigned = startsAcross || startsDown ? number : null;
      if (assigned) {
        starts.set(`${row},${col}`, assigned);
        number += 1;
      }
      line.push({ black: false, letter, number: assigned });
    }
    cells.push(line);
  }
  return { cells, starts };
}

function runsOf(grid: (string | null)[][], dir: "across" | "down"): { letters: string; row: number; col: number }[] {
  const size = grid.length;
  const runs: { letters: string; row: number; col: number }[] = [];
  if (dir === "across") {
    for (let row = 0; row < size; row += 1) {
      let col = 0;
      while (col < size) {
        if (!grid[row]?.[col]) {
          col += 1;
          continue;
        }
        const start = col;
        let letters = "";
        while (col < size && grid[row]?.[col]) {
          letters += grid[row]?.[col];
          col += 1;
        }
        if (letters.length >= 2) runs.push({ letters, row, col: start });
      }
    }
  } else {
    for (let col = 0; col < size; col += 1) {
      let row = 0;
      while (row < size) {
        if (!grid[row]?.[col]) {
          row += 1;
          continue;
        }
        const start = row;
        let letters = "";
        while (row < size && grid[row]?.[col]) {
          letters += grid[row]?.[col];
          row += 1;
        }
        if (letters.length >= 2) runs.push({ letters, row: start, col });
      }
    }
  }
  return runs;
}

function entriesFromPlaced(
  cells: CrosswordCell[][],
  starts: Map<string, number>,
  placed: readonly Placed[],
  cropped: (string | null)[][],
): CrosswordEntry[] | undefined {
  const box = boundingBox(cropped);
  if (!box) return undefined;
  const entries: CrosswordEntry[] = [];
  for (const item of placed) {
    let row = -1;
    let col = -1;
    outer: for (let r = 0; r < cropped.length; r += 1) {
      for (let c = 0; c < cropped.length; c += 1) {
        if (cropped[r]?.[c] !== item.letters[0]) continue;
        let match = true;
        for (let i = 0; i < item.letters.length; i += 1) {
          const rr = item.dir === "down" ? r + i : r;
          const cc = item.dir === "across" ? c + i : c;
          if (cropped[rr]?.[cc] !== item.letters[i]) {
            match = false;
            break;
          }
        }
        if (!match) continue;
        const beforeR = item.dir === "down" ? r - 1 : r;
        const beforeC = item.dir === "across" ? c - 1 : c;
        if (inBounds(cropped.length, beforeR, beforeC) && cropped[beforeR]?.[beforeC]) continue;
        const afterR = item.dir === "down" ? r + item.letters.length : r;
        const afterC = item.dir === "across" ? c + item.letters.length : c;
        if (inBounds(cropped.length, afterR, afterC) && cropped[afterR]?.[afterC]) continue;
        row = r;
        col = c;
        break outer;
      }
    }
    if (row < 0) return undefined;
    const number = starts.get(`${row},${col}`);
    if (!number) return undefined;
    entries.push({
      number,
      direction: item.dir,
      answer: item.letters,
      clue: item.candidate.clue,
      row,
      col,
      storySlug: item.candidate.story.slug,
      storyTitle: item.candidate.story.title,
      storyPath: `/story/${item.candidate.story.slug}`,
    });
  }
  entries.sort((a, b) => a.number - b.number || a.direction.localeCompare(b.direction));
  void cells;
  return entries;
}

function finishPuzzle(
  level: CrosswordLevel,
  week: string,
  start: string,
  placed: Placed[],
  work: (string | null)[][],
): CrosswordPuzzle | undefined {
  const spec = LEVEL_SPEC[level];
  if (placed.length < spec.minWords) return undefined;
  const cropped = cropAndPad(work, spec.minSize, spec.maxSize);
  if (!cropped) return undefined;
  const acrossRuns = runsOf(cropped, "across");
  const downRuns = runsOf(cropped, "down");
  if (acrossRuns.some((run) => run.letters.length < 3) || downRuns.some((run) => run.letters.length < 3)) return undefined;
  const placedKeys = new Set(placed.map((item) => `${item.dir}:${item.letters}`));
  for (const run of acrossRuns) {
    if (![...placedKeys].some((key) => key === `across:${run.letters}`)) return undefined;
  }
  for (const run of downRuns) {
    if (![...placedKeys].some((key) => key === `down:${run.letters}`)) return undefined;
  }
  const numbered = numberGrid(cropped);
  const entries = entriesFromPlaced(numbered.cells, numbered.starts, placed, cropped);
  if (!entries || entries.length !== placed.length) return undefined;
  const puzzle: CrosswordPuzzle = {
    level,
    week,
    start,
    end: addDays(start, 6),
    path: crosswordPath(week, level),
    size: cropped.length,
    grid: numbered.cells,
    entries,
    across: entries.filter((entry) => entry.direction === "across"),
    down: entries.filter((entry) => entry.direction === "down"),
  };
  return crosswordIssues(puzzle).length ? undefined : puzzle;
}

function fillGrid(
  grid: (string | null)[][],
  placed: Placed[],
  rest: Candidate[],
  maxWords: number,
  rng: () => number,
) {
  let progressed = true;
  while (progressed && placed.length < maxWords) {
    progressed = false;
    for (const candidate of rest) {
      if (placed.length >= maxWords) break;
      if (placed.some((item) => item.letters === candidate.letters)) continue;
      const next = tryPlace(grid, candidate, placed, rng);
      if (!next) continue;
      placed.push(next);
      progressed = true;
    }
  }
}

function buildOnce(candidates: Candidate[], level: CrosswordLevel, week: string, start: string, rng: () => number): CrosswordPuzzle | undefined {
  const spec = LEVEL_SPEC[level];
  const ranked = shuffle(candidates, rng).sort((a, b) => b.score - a.score || a.letters.length - b.letters.length);
  const unique: Candidate[] = [];
  const used = new Set<string>();
  for (const candidate of ranked) {
    if (used.has(candidate.letters) || candidate.letters.length > spec.maxSize) continue;
    used.add(candidate.letters);
    unique.push(candidate);
  }
  if (unique.length < spec.minWords) return undefined;
  const workSize = spec.maxSize;
  const starters = unique.filter((item) => item.letters.length >= Math.min(spec.maxSize, level === "kid" ? 4 : 5)).slice(0, 12);
  for (const first of starters.length ? starters : unique.slice(0, 8)) {
    for (const dir of ["across", "down"] as const) {
      const grid = emptyWork(workSize);
      const row = dir === "across" ? Math.floor(workSize / 2) : Math.floor((workSize - first.letters.length) / 2);
      const col = dir === "across" ? Math.floor((workSize - first.letters.length) / 2) : Math.floor(workSize / 2);
      if (canPlace(grid, first.letters, row, col, dir, false) < 0) continue;
      stamp(grid, first.letters, row, col, dir);
      const placed: Placed[] = [{ letters: first.letters, row, col, dir, candidate: first }];
      const rest = unique.filter((item) => item.letters !== first.letters);
      fillGrid(grid, placed, rest, spec.maxWords, rng);
      const puzzle = finishPuzzle(level, week, start, placed, grid);
      if (puzzle) return puzzle;
    }
  }
  return undefined;
}

export function generateCrossword(
  stories: readonly CrosswordSource[],
  level: CrosswordLevel,
  week: string,
  start: string,
): CrosswordPuzzle | undefined {
  const candidates = crosswordCandidates(stories, level);
  const rng = mulberry32(hashSeed(`${week}|${level}|${candidates.map((item) => item.letters).join(",")}`));
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const puzzle = buildOnce(candidates, level, week, start, rng);
    if (puzzle) return puzzle;
  }
  return undefined;
}

export function crosswordIssues(puzzle: CrosswordPuzzle): string[] {
  const issues: string[] = [];
  const spec = LEVEL_SPEC[puzzle.level];
  if (puzzle.size < spec.minSize || puzzle.size > spec.maxSize) {
    issues.push(`Grid size ${puzzle.size} is outside ${spec.minSize}-${spec.maxSize}.`);
  }
  if (puzzle.grid.length !== puzzle.size || puzzle.grid.some((row) => row.length !== puzzle.size)) {
    issues.push("The grid is not square.");
  }
  if (puzzle.entries.length < spec.minWords || puzzle.entries.length > spec.maxWords) {
    issues.push(`Word count ${puzzle.entries.length} is outside ${spec.minWords}-${spec.maxWords}.`);
  }
  const work: (string | null)[][] = puzzle.grid.map((row) => row.map((cell) => (cell.black ? null : cell.letter)));
  for (const entry of puzzle.entries) {
    for (let index = 0; index < entry.answer.length; index += 1) {
      const row = entry.direction === "down" ? entry.row + index : entry.row;
      const col = entry.direction === "across" ? entry.col + index : entry.col;
      const letter = puzzle.grid[row]?.[col];
      if (!letter || letter.black || letter.letter !== entry.answer[index]) {
        issues.push(`${entry.answer} does not match the grid.`);
        break;
      }
    }
    if (!entry.clue || appearsIn(entry.clue, entry.answer)) issues.push(`${entry.answer} is named in its clue.`);
    if (!entry.storyPath.startsWith("/story/")) issues.push(`${entry.answer} is missing a story link.`);
  }
  const numbered = numberGrid(work);
  for (let row = 0; row < puzzle.size; row += 1) {
    for (let col = 0; col < puzzle.size; col += 1) {
      const cell = puzzle.grid[row]?.[col];
      const expect = numbered.cells[row]?.[col];
      if (!cell || !expect || cell.black !== expect.black || cell.letter !== expect.letter || cell.number !== expect.number) {
        issues.push(`Cell ${row + 1},${col + 1} is numbered or filled incorrectly.`);
      }
    }
  }
  const acrossRuns = runsOf(work, "across");
  const downRuns = runsOf(work, "down");
  for (const run of [...acrossRuns, ...downRuns]) {
    if (run.letters.length < 3) issues.push(`A ${run.letters.length}-letter run is too short.`);
  }
  const acrossSet = new Set(puzzle.across.map((entry) => `${entry.row},${entry.col},${entry.answer}`));
  const downSet = new Set(puzzle.down.map((entry) => `${entry.row},${entry.col},${entry.answer}`));
  const acrossRunsSet = new Set(acrossRuns.map((run) => `${run.row},${run.col},${run.letters}`));
  const downRunsSet = new Set(downRuns.map((run) => `${run.row},${run.col},${run.letters}`));
  for (const run of acrossRuns) {
    if (!acrossSet.has(`${run.row},${run.col},${run.letters}`)) issues.push(`Across run ${run.letters} is not a numbered word.`);
  }
  for (const run of downRuns) {
    if (!downSet.has(`${run.row},${run.col},${run.letters}`)) issues.push(`Down run ${run.letters} is not a numbered word.`);
  }
  for (const entry of puzzle.across) {
    if (!acrossRunsSet.has(`${entry.row},${entry.col},${entry.answer}`)) issues.push(`${entry.answer} is not a full across run.`);
  }
  for (const entry of puzzle.down) {
    if (!downRunsSet.has(`${entry.row},${entry.col},${entry.answer}`)) issues.push(`${entry.answer} is not a full down run.`);
  }
  const numbers = puzzle.entries.map((entry) => `${entry.number}:${entry.direction}`);
  if (new Set(numbers).size !== numbers.length) issues.push("Two clues share the same number and direction.");
  for (let row = 0; row < puzzle.size; row += 1) {
    for (let col = 0; col < puzzle.size; col += 1) {
      const cell = puzzle.grid[row]?.[col];
      if (!cell || cell.black) continue;
      const inAcross = puzzle.across.some((entry) => entry.row === row && col >= entry.col && col < entry.col + entry.answer.length);
      const inDown = puzzle.down.some((entry) => entry.col === col && row >= entry.row && row < entry.row + entry.answer.length);
      if (!inAcross && !inDown) issues.push(`Letter at ${row + 1},${col + 1} is not part of a word.`);
    }
  }
  const answers = puzzle.entries.map((entry) => entry.answer);
  if (new Set(answers).size !== answers.length) issues.push("An answer is repeated.");
  return issues;
}

function storiesForWeek<T extends CrosswordSource>(stories: readonly T[], start: string): T[] {
  const end = addDays(start, 6);
  return stories.filter((story) => !story.draft && parseIsoDate(story.date) && story.date >= start && story.date <= end);
}

function latestDate(stories: readonly CrosswordSource[], fallback: string): string {
  return stories.reduce((max, story) => (story.date > max ? story.date : max), fallback);
}

function buildWeekPuzzle<T extends CrosswordSource>(
  requestedStart: string,
  stories: readonly T[],
  today: string,
): CrosswordWeek | undefined {
  const launch = launchWeekStart();
  const current = weekStart(today);
  let start = requestedStart;
  while (start >= launch) {
    const weekStories = storiesForWeek(stories, start);
    const week = isoWeekId(start);
    const kid = generateCrossword(weekStories, "kid", week, start);
    const adult = generateCrossword(weekStories, "adult", week, start);
    if (kid && adult) {
      const requestedWeek = isoWeekId(requestedStart);
      const end = addDays(requestedStart, 6);
      const inProgress = requestedStart === current;
      const rangeLabel = formatWeekRange(requestedStart, end);
      const fallback = start !== requestedStart;
      return {
        week: requestedWeek,
        start: requestedStart,
        end,
        path: crosswordPath(requestedWeek),
        inProgress,
        rangeLabel,
        title: inProgress ? `Good News Crossword, So Far: ${rangeLabel}` : `Good News Crossword: ${rangeLabel}`,
        heading: inProgress ? "This week's crossword, so far." : "This week's crossword.",
        description: fallback
          ? `A kid and adult crossword for ${rangeLabel}. This week did not have enough story words, so the grids use the previous week.`
          : `A kid and adult crossword for ${rangeLabel}, made from words already in that week's story titles and summaries.`,
        requestedWeek,
        sourceWeek: week,
        fallback,
        latest: latestDate(weekStories.length ? weekStories : storiesForWeek(stories, start), requestedStart),
        kid,
        adult,
      };
    }
    start = addDays(start, -7);
  }
  return undefined;
}

export function buildCrosswordWeeks<T extends CrosswordSource>(stories: readonly T[], today = mountainDay()): CrosswordWeek[] {
  const launch = launchWeekStart();
  const current = weekStart(today);
  const weeks: CrosswordWeek[] = [];
  for (let start = launch; start <= current; start = addDays(start, 7)) {
    const puzzle = buildWeekPuzzle(start, stories, today);
    if (puzzle) weeks.push(puzzle);
  }
  return weeks;
}

let cache: CrosswordWeek[] | null = null;

export function getCrosswordWeeks(): CrosswordWeek[] {
  if (cache && process.env.NODE_ENV !== "development") return cache;
  const weeks = buildCrosswordWeeks(getPublishedStories());
  if (process.env.NODE_ENV !== "development") cache = weeks;
  return weeks;
}

export function crosswordsToPrerender(weeks = getCrosswordWeeks()): CrosswordWeek[] {
  if (weeks.length <= MAX_PRERENDERED_WEEKS) return weeks;
  return weeks
    .slice()
    .sort((a, b) => (a.start < b.start ? 1 : -1))
    .slice(0, MAX_PRERENDERED_WEEKS)
    .reverse();
}

export function crosswordByWeek(week: string, weeks = getCrosswordWeeks()): CrosswordWeek | undefined {
  const parsed = parseIsoWeekId(week);
  if (!parsed) return undefined;
  return weeks.find((item) => item.week === parsed.week);
}

export function latestCrossword(weeks = getCrosswordWeeks()): CrosswordWeek | undefined {
  return weeks[weeks.length - 1];
}

export function crosswordForMonday(start: string, weeks = getCrosswordWeeks()): CrosswordWeek | undefined {
  return weeks.find((item) => item.start === start);
}

function sampleStory(partial: Partial<CrosswordSource> & Pick<CrosswordSource, "slug">): CrosswordSource {
  return {
    title: "Neighbors rebuilt the town garden after the spring flood",
    dek: "Volunteers in Denver planted apple trees, saved the old barn owl, and opened the park again.",
    date: "2026-10-07",
    city: "Denver",
    country: "US",
    state: "CO",
    kidFriendly: true,
    kidWord: "garden",
    ...partial,
  };
}

function fixtureStories(): CrosswordSource[] {
  return [
    sampleStory({ slug: "denver-garden", title: "Denver neighbors rebuilt the garden", dek: "The Denver garden has apple trees, a barn owl, and a new path for kids." }),
    sampleStory({ slug: "casper-owl", city: "Casper", state: "WY", title: "Casper students saved a barn owl", dek: "The owl now lives in a quiet barn outside Casper after the storm.", kidWord: "owl" }),
    sampleStory({ slug: "boise-park", city: "Boise", state: "ID", title: "Boise opened a river park", dek: "Families in Boise can walk the river path and watch ducks on the water.", kidWord: "river" }),
    sampleStory({ slug: "tulsa-horse", city: "Tulsa", state: "OK", title: "Tulsa firefighters led a horse home", dek: "The horse walked out of the creek with help from Tulsa crews.", kidWord: "horse" }),
    sampleStory({ slug: "salem-books", city: "Salem", state: "OR", title: "Salem packed free books for kids", dek: "The Salem library gave each child a book and a pencil for school.", kidWord: "books" }),
    sampleStory({ slug: "maine-seal", city: "Portland", state: "ME", title: "Maine volunteers returned a seal", dek: "The seal swam back to the bay after a week of care in Maine.", kidWord: "seal" }),
    sampleStory({ slug: "ohio-bread", city: "Dayton", state: "OH", title: "Dayton bakers shared warm bread", dek: "Ohio neighbors lined up for bread, soup, and a kind word downtown.", kidWord: "bread" }),
    sampleStory({ slug: "utah-crane", city: "Ogden", state: "UT", title: "Ogden kids counted sandhill cranes", dek: "The crane count in Utah rose after the marsh was cleaned.", kidWord: "crane" }),
  ];
}

/** Fixture and live checks. validate-stories calls this. */
export function assertCrosswords() {
  if (CROSSWORD_INDEX_PATH !== "/crossword") throw new Error("The crossword index should live at /crossword.");
  if (isoWeekId("2026-10-07") !== isoWeekId("2026-10-05")) throw new Error("A Wednesday should share the Monday ISO week.");
  if (isoWeekId("2027-01-01") !== "2026-w53") throw new Error("January 1, 2027 should fall in 2026-w53.");
  if (isoWeekId("2027-01-04") !== "2027-w01") throw new Error("January 4, 2027 should start 2027-w01.");
  const parsed = parseIsoWeekId("2027-W01");
  if (!parsed || parsed.week !== "2027-w01" || parsed.start !== "2027-01-04") {
    throw new Error("2027-w01 should parse to the Monday of that ISO week.");
  }
  if (parseIsoWeekId("2027-w99") || parseIsoWeekId("week-1")) throw new Error("A bad week id should be rejected.");

  const stories = fixtureStories();
  const kidWords = crosswordCandidates(stories, "kid").map((item) => item.letters);
  if (!kidWords.includes("DENVER") || !kidWords.includes("OWL") || !kidWords.includes("GARDEN")) {
    throw new Error("Kid candidates should include places, animals, and vocabulary already in the stories.");
  }
  if (kidWords.includes("NEIGHBORS") === false && kidWords.includes("PLANTED")) {
    throw new Error("A word that is not in the title or summary should stay out.");
  }
  for (const candidate of crosswordCandidates(stories, "kid")) {
    const text = `${candidate.story.title} ${candidate.story.dek}`;
    if (!appearsIn(text, candidate.letters)) throw new Error(`${candidate.letters} is not in its story title or summary.`);
    if (appearsIn(candidate.clue, candidate.letters)) throw new Error(`${candidate.letters} should be blanked in the clue.`);
  }

  const firstKid = generateCrossword(stories, "kid", "2026-w41", "2026-10-05");
  const secondKid = generateCrossword(stories, "kid", "2026-w41", "2026-10-05");
  const firstAdult = generateCrossword(stories, "adult", "2026-w41", "2026-10-05");
  const secondAdult = generateCrossword(stories, "adult", "2026-w41", "2026-10-05");
  if (!firstKid || !firstAdult) throw new Error("The fixture week should fill a kid grid and an adult grid.");
  if (JSON.stringify(firstKid) !== JSON.stringify(secondKid) || JSON.stringify(firstAdult) !== JSON.stringify(secondAdult)) {
    throw new Error("The same week and stories should always build the same crossword.");
  }
  const otherWeek = generateCrossword(stories, "kid", "2026-w42", "2026-10-12");
  if (!otherWeek) throw new Error("A second fixture week should still fill a kid grid.");
  for (const puzzle of [firstKid, firstAdult]) {
    const issues = crosswordIssues(puzzle);
    if (issues.length) throw new Error(`Fixture ${puzzle.level} crossword is invalid: ${issues[0]}`);
  }

  const thin = [sampleStory({ slug: "thin", title: "A short local note", dek: "The town helped." })];
  if (generateCrossword(thin, "kid", "2026-w41", "2026-10-05") || generateCrossword(thin, "adult", "2026-w41", "2026-10-05")) {
    throw new Error("A week with too few usable words should not invent a grid.");
  }
  const fallbackWeeks = buildCrosswordWeeks(
    [
      ...stories,
      sampleStory({
        slug: "thin-next",
        date: "2026-10-14",
        title: "A short local note",
        dek: "The town helped.",
        kidFriendly: true,
      }),
    ],
    "2026-10-20",
  );
  const thinWeek = fallbackWeeks.find((week) => week.start === "2026-10-12");
  if (!thinWeek?.fallback || thinWeek.sourceWeek !== isoWeekId("2026-10-05")) {
    throw new Error("A thin week should fall back to the previous week instead of drawing a broken grid.");
  }
  if (crosswordIssues(thinWeek.kid).length || crosswordIssues(thinWeek.adult).length) {
    throw new Error("A fallback week should still render a valid kid grid and adult grid.");
  }

  const published = getPublishedStories();
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  const live = buildCrosswordWeeks(published);
  if (!live.length) throw new Error("Published stories should fill at least one crossword week.");
  const current = latestCrossword(live);
  if (!current) throw new Error("The current crossword week is missing.");
  for (const week of live) {
    if (week.path !== crosswordPath(week.week)) throw new Error(`${week.path} should use the ISO week id.`);
    if (week.kid.level !== "kid" || week.adult.level !== "adult") throw new Error(`${week.path} is missing a level.`);
    for (const puzzle of [week.kid, week.adult]) {
      const issues = crosswordIssues(puzzle);
      if (issues.length) throw new Error(`${week.path} ${puzzle.level}: ${issues[0]}`);
      for (const entry of puzzle.entries) {
        const story = bySlug.get(entry.storySlug);
        if (!story) throw new Error(`${week.path} links a missing story.`);
        const text = `${story.title} ${story.dek}`;
        if (!appearsIn(text, entry.answer)) throw new Error(`${entry.answer} is not in ${story.slug}.`);
      }
    }
  }
  const again = buildCrosswordWeeks(published);
  if (JSON.stringify(again.map((week) => ({ week: week.week, kid: week.kid.entries, adult: week.adult.entries }))) !==
    JSON.stringify(live.map((week) => ({ week: week.week, kid: week.kid.entries, adult: week.adult.entries })))) {
    throw new Error("Live crossword weeks should stay the same when rebuilt.");
  }
  console.log(
    `Crosswords: ${live.length} weeks since ${launchWeekStart()}. Current ${current.week} kid ${current.kid.size}x${current.kid.size}/${current.kid.entries.length} adult ${current.adult.size}x${current.adult.size}/${current.adult.entries.length}${current.fallback ? " (fallback)" : ""}.`,
  );
}
