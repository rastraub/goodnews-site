/**
 * Groups of stories that share a photo, newest first.
 * A shared photo is the same normalized imageCreditUrl, or the same main
 * image file byte for byte. Nothing is rewritten.
 *
 *   npm run photo-reuse-report
 *   npm run photo-reuse-report -- --since 2026-10-30
 *
 * `--since` keeps groups that include a story on or after that date.
 * Story counts for those groups still include the older stories in them.
 */
import path from "path";
import { loadAllStories } from "../lib/stories";
import {
  ENFORCE_FROM,
  REUSE_WINDOW_DAYS,
  hashStoryImages,
  photoReuseGroups,
  photoReuseTallies,
  type PhotoReuseGroup,
  type PhotoReuseTallies,
  type ReuseTally,
} from "../lib/photo-reuse";

function readSince(argv: string[]): string | undefined {
  const args = argv.slice(2);
  let since: string | undefined;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--since") {
      const value = args[i + 1];
      if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new Error("Pass a date after --since, like --since 2026-10-30.");
      }
      since = value;
      i += 1;
      continue;
    }
    throw new Error(`Unknown option ${arg}. Use --since YYYY-MM-DD.`);
  }
  return since;
}

function tallyLine(label: string, tally: ReuseTally): string {
  return `  ${label}: ${tally.groups} groups, ${tally.stories} stories`;
}

function printTallies(title: string, tallies: PhotoReuseTallies) {
  console.log(title);
  console.log(tallyLine("Same normalized credit URL", tallies.credit));
  console.log(tallyLine("Byte-identical main image", tallies.bytes));
  console.log(tallyLine("Shared photo, either way", tallies.either));
  console.log(tallyLine("Exact imageCreditUrl, no normalization", tallies.exactCredit));
}

function groupKind(group: PhotoReuseGroup): string {
  if (group.sameCredit && group.sameBytes) return "same credit URL, byte-identical files";
  if (group.sameCredit) return "same credit URL";
  return "byte-identical files";
}

function printGroups(groups: PhotoReuseGroup[]) {
  console.log("");
  console.log(`${groups.length} shared-photo groups, newest first`);
  for (const group of groups) {
    const newest = group.stories[0];
    console.log("");
    console.log(`${group.stories.length} stories · newest ${newest.date} ${newest.slug} · ${groupKind(group)}`);
    for (const story of group.stories) {
      console.log(`  ${story.date}  ${story.slug}`);
      console.log(`    ${story.imageCreditUrl}`);
    }
  }
}

function main() {
  const since = readSince(process.argv);
  const stories = loadAllStories();
  const hashes = hashStoryImages(stories, path.join(process.cwd(), "public"));
  const allTime = photoReuseTallies(stories, { imageHashes: hashes });
  const listed = photoReuseGroups(stories, { imageHashes: hashes, since });

  console.log(`Fresh photo report. ${stories.length} stories.`);
  console.log(
    "Credit URLs are normalized: percent-decoding, spaces and underscores, query and fragment dropped, File: name compared without case.",
  );
  console.log("The byte check hashes the main image under public/. Thumbnails are not compared.");
  console.log("");
  printTallies("All time", allTime);
  if (since) {
    console.log("");
    printTallies(
      `Since ${since} (a group counts when one of its stories is on or after that date; the story total includes older stories in the group)`,
      photoReuseTallies(stories, { imageHashes: hashes, since }),
    );
  }
  printGroups(listed);
  console.log("");
  console.log(
    `Stories dated before ${ENFORCE_FROM} are grandfathered. Validation fails a story on or after that date when it shares a photo with another story from the previous ${REUSE_WINDOW_DAYS} days, or any later story, unless imageReuseReason is set.`,
  );
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
