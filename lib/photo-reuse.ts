/**
 * Fresh Photo Guard.
 *
 * A story dated on or after ENFORCE_FROM fails validation when it shares a
 * photo with another story from the previous 90 days, or with any later
 * story. Stories dated earlier are grandfathered, so the archive still builds.
 * `imageReuseReason` is the escape hatch for a specific reuse.
 *
 * The same photo means the same normalized imageCreditUrl, or a main image
 * file under public/ with identical bytes.
 */
import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import { MIN_IMAGE_REUSE_REASON } from "./story-schema";

/** First date the guard fails a story. Earlier stories are left alone. */
export const ENFORCE_FROM = "2026-12-01";

/** How far back a new story has to look. Later stories always count. */
export const REUSE_WINDOW_DAYS = 90;

export type PhotoReuseStory = {
  slug: string;
  date: string;
  image: string;
  imageCreditUrl: string;
  imageReuseReason?: string;
};

export type SharedPhoto = {
  slug: string;
  date: string;
  image: string;
  imageCreditUrl: string;
  /** credit: same normalized URL. bytes: same file hash. both: the two agree. */
  via: "credit" | "bytes" | "both";
};

export type PhotoReuseViolation = {
  slug: string;
  otherSlug: string;
  imageCreditUrl: string;
  message: string;
};

export type PhotoReuseGroup = {
  /** Newest story first. */
  stories: PhotoReuseStory[];
  sameCredit: boolean;
  sameBytes: boolean;
};

export type ReuseTally = {
  groups: number;
  stories: number;
};

export type PhotoReuseTallies = {
  /** Normalized imageCreditUrl. */
  credit: ReuseTally;
  /** Byte-identical main image files. */
  bytes: ReuseTally;
  /** Stories connected by either kind of match. */
  either: ReuseTally;
  /** imageCreditUrl with nothing decoded or case-folded. */
  exactCredit: ReuseTally;
};

export function hasImageReuseReason(reason: string | undefined): boolean {
  return (reason?.trim().length ?? 0) >= MIN_IMAGE_REUSE_REASON;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value.replace(/%[0-9A-Fa-f]{2}/g, (sequence) => {
      try {
        return decodeURIComponent(sequence);
      } catch {
        return sequence;
      }
    });
  }
}

/**
 * One key per photo page.
 * Decodes %XX (more than once when a URL was encoded twice), drops the query
 * and fragment, treats spaces and underscores as the same character, and
 * compares the File: name without case. The host is lowercased. The rest of
 * the path stays as written.
 */
export function normalizeImageCreditUrl(input: string): string {
  let url = input.trim().replace(/[?#].*$/, "");
  for (let i = 0; i < 3; i += 1) {
    const decoded = safeDecode(url);
    if (decoded === url) break;
    url = decoded;
  }
  url = url.normalize("NFC").replace(/\/+$/, "");
  const origin = url.match(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i);
  const prefix = origin ? url.slice(0, origin[0].length).toLowerCase() + url.slice(origin[0].length) : url;
  const fileMatch = prefix.match(/^(.*?)(file:)([^/]*)$/i);
  if (!fileMatch) return prefix;
  const name = fileMatch[3].replace(/[\s_]+/g, " ").trim().toLowerCase();
  return `${fileMatch[1]}file:${name}`;
}

function shiftIsoDate(iso: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const utc = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  return utc.toISOString().slice(0, 10);
}

/** A reuse counts when the other story is inside the 90-day window or later. */
export function sharesPhotoWindow(storyDate: string, otherDate: string, windowDays = REUSE_WINDOW_DAYS): boolean {
  return otherDate >= shiftIsoDate(storyDate, -windowDays);
}

function creditKey(url: string): string {
  return normalizeImageCreditUrl(url);
}

function byteKey(story: PhotoReuseStory, hashes: ReadonlyMap<string, string> | undefined): string {
  return hashes?.get(story.image) ?? "";
}

export function findSharedPhotos(
  story: PhotoReuseStory,
  stories: readonly PhotoReuseStory[],
  options?: { imageHashes?: ReadonlyMap<string, string> },
): SharedPhoto[] {
  const credit = creditKey(story.imageCreditUrl);
  const hash = byteKey(story, options?.imageHashes);
  const matches: SharedPhoto[] = [];
  for (const other of stories) {
    if (other === story) continue;
    const sameCredit = credit !== "" && creditKey(other.imageCreditUrl) === credit;
    const otherHash = byteKey(other, options?.imageHashes);
    const sameBytes = hash !== "" && otherHash === hash;
    if (!sameCredit && !sameBytes) continue;
    let via: SharedPhoto["via"] = "bytes";
    if (sameCredit && sameBytes) via = "both";
    else if (sameCredit) via = "credit";
    matches.push({
      slug: other.slug,
      date: other.date,
      image: other.image,
      imageCreditUrl: other.imageCreditUrl,
      via,
    });
  }
  matches.sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));
  return matches;
}

function violationMessage(story: PhotoReuseStory, other: SharedPhoto): string {
  const advice = "Find a different, story-specific photo. See ADDING_STORIES.md.";
  const sameText = story.imageCreditUrl === other.imageCreditUrl;
  if (other.via === "bytes") {
    const credits = sameText ? story.imageCreditUrl : `${story.imageCreditUrl} and ${other.imageCreditUrl}`;
    return `${story.slug} shares a photo with ${other.slug} (byte-identical image file; ${credits}). ${advice}`;
  }
  const credits = sameText ? story.imageCreditUrl : `${story.imageCreditUrl} and ${other.imageCreditUrl}`;
  return `${story.slug} shares a photo with ${other.slug} (${credits}). ${advice}`;
}

export function photoReuseViolations(
  stories: readonly PhotoReuseStory[],
  options?: { imageHashes?: ReadonlyMap<string, string>; enforceFrom?: string; windowDays?: number },
): PhotoReuseViolation[] {
  const enforceFrom = options?.enforceFrom ?? ENFORCE_FROM;
  const windowDays = options?.windowDays ?? REUSE_WINDOW_DAYS;
  const violations: PhotoReuseViolation[] = [];
  for (const story of stories) {
    if (story.date < enforceFrom) continue;
    if (hasImageReuseReason(story.imageReuseReason)) continue;
    for (const other of findSharedPhotos(story, stories, options)) {
      if (!sharesPhotoWindow(story.date, other.date, windowDays)) continue;
      violations.push({
        slug: story.slug,
        otherSlug: other.slug,
        imageCreditUrl: story.imageCreditUrl,
        message: violationMessage(story, other),
      });
    }
  }
  violations.sort((a, b) => a.slug.localeCompare(b.slug) || a.otherSlug.localeCompare(b.otherSlug));
  return violations;
}

function compareStories(a: PhotoReuseStory, b: PhotoReuseStory): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.slug.localeCompare(b.slug);
}

function bucketsBy(stories: readonly PhotoReuseStory[], keyFn: (story: PhotoReuseStory) => string): PhotoReuseStory[][] {
  const map = new Map<string, PhotoReuseStory[]>();
  for (const story of stories) {
    const key = keyFn(story);
    if (!key) continue;
    const list = map.get(key);
    if (list) list.push(story);
    else map.set(key, [story]);
  }
  return [...map.values()].filter((list) => list.length > 1);
}

function touching(groups: PhotoReuseStory[][], since: string | undefined): PhotoReuseStory[][] {
  if (!since) return groups;
  return groups.filter((group) => group.some((story) => story.date >= since));
}

function tallyOf(groups: PhotoReuseStory[][]): ReuseTally {
  return {
    groups: groups.length,
    stories: groups.reduce((total, group) => total + group.length, 0),
  };
}

function clusterGroups(
  stories: readonly PhotoReuseStory[],
  hashes: ReadonlyMap<string, string> | undefined,
): PhotoReuseGroup[] {
  const parent = stories.map((_, index) => index);
  const find = (index: number): number => {
    let root = index;
    while (parent[root] !== root) root = parent[root];
    let cursor = index;
    while (parent[cursor] !== root) {
      const next = parent[cursor];
      parent[cursor] = root;
      cursor = next;
    }
    return root;
  };
  const union = (left: number, right: number) => {
    const leftRoot = find(left);
    const rightRoot = find(right);
    if (leftRoot !== rightRoot) parent[rightRoot] = leftRoot;
  };

  const creditAt = new Map<string, number>();
  const byteAt = new Map<string, number>();
  stories.forEach((story, index) => {
    const credit = creditKey(story.imageCreditUrl);
    if (credit) {
      const previous = creditAt.get(credit);
      if (previous === undefined) creditAt.set(credit, index);
      else union(previous, index);
    }
    const hash = byteKey(story, hashes);
    if (hash) {
      const previous = byteAt.get(hash);
      if (previous === undefined) byteAt.set(hash, index);
      else union(previous, index);
    }
  });

  const members = new Map<number, PhotoReuseStory[]>();
  stories.forEach((story, index) => {
    const root = find(index);
    const list = members.get(root);
    if (list) list.push(story);
    else members.set(root, [story]);
  });

  const groups: PhotoReuseGroup[] = [];
  for (const list of members.values()) {
    if (list.length < 2) continue;
    const sorted = [...list].sort(compareStories);
    const credits = new Map<string, number>();
    const bytes = new Map<string, number>();
    let sameCredit = false;
    let sameBytes = false;
    for (const story of sorted) {
      const credit = creditKey(story.imageCreditUrl);
      const creditCount = (credits.get(credit) ?? 0) + 1;
      credits.set(credit, creditCount);
      if (credit && creditCount > 1) sameCredit = true;
      const hash = byteKey(story, hashes);
      if (!hash) continue;
      const byteCount = (bytes.get(hash) ?? 0) + 1;
      bytes.set(hash, byteCount);
      if (byteCount > 1) sameBytes = true;
    }
    groups.push({ stories: sorted, sameCredit, sameBytes });
  }

  groups.sort((a, b) => compareStories(a.stories[0], b.stories[0]));
  return groups;
}

export function photoReuseGroups(
  stories: readonly PhotoReuseStory[],
  options?: { imageHashes?: ReadonlyMap<string, string>; since?: string },
): PhotoReuseGroup[] {
  const groups = clusterGroups(stories, options?.imageHashes);
  if (!options?.since) return groups;
  return groups.filter((group) => group.stories.some((story) => story.date >= options.since!));
}

export function photoReuseTallies(
  stories: readonly PhotoReuseStory[],
  options?: { imageHashes?: ReadonlyMap<string, string>; since?: string },
): PhotoReuseTallies {
  const since = options?.since;
  const credit = touching(
    bucketsBy(stories, (story) => creditKey(story.imageCreditUrl)),
    since,
  );
  const bytes = touching(
    bucketsBy(stories, (story) => byteKey(story, options?.imageHashes)),
    since,
  );
  const exactCredit = touching(
    bucketsBy(stories, (story) => story.imageCreditUrl.trim()),
    since,
  );
  const either = photoReuseGroups(stories, options);
  return {
    credit: tallyOf(credit),
    bytes: tallyOf(bytes),
    either: tallyOf(either.map((group) => group.stories)),
    exactCredit: tallyOf(exactCredit),
  };
}

/** SHA-256 of each distinct main image. Missing files are omitted. */
export function hashStoryImages(stories: readonly { image: string }[], publicDir: string): Map<string, string> {
  const hashes = new Map<string, string>();
  const root = path.resolve(publicDir);
  for (const story of stories) {
    if (hashes.has(story.image)) continue;
    const relative = story.image.replace(/^\/+/, "");
    const file = path.resolve(root, relative);
    if (file !== root && !file.startsWith(root + path.sep)) {
      hashes.set(story.image, "");
      continue;
    }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      hashes.set(story.image, "");
      continue;
    }
    const digest = createHash("sha256").update(fs.readFileSync(file)).digest("hex");
    hashes.set(story.image, digest);
  }
  return hashes;
}
