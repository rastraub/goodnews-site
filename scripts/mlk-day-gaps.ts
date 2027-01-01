import { MLK_EDITIONS, MLK_KIDS_MIN, MLK_KIDS_MAX, buildMlkDayHub, loadMlkEditorConfig } from "../lib/mlk-day";
import { getPublishedStories } from "../lib/stories";

const stories = getPublishedStories();

for (const edition of MLK_EDITIONS) {
  const config = loadMlkEditorConfig(edition);
  const hub = buildMlkDayHub(stories, config, edition);
  const pinList = Object.entries(config.states);
  console.log(
    `MLK Day ${edition.year}: ${hub.covered.length} of ${hub.slots.length} places covered from ${edition.archiveYear} (50 states and D.C.).`,
  );
  console.log(`Classroom stories: ${hub.kids.length} (aim for ${MLK_KIDS_MIN} to ${MLK_KIDS_MAX}).`);
  for (const item of hub.kids) {
    console.log(`  ${item.story.state ?? "--"} ${item.story.slug}${item.pinned ? " (pinned)" : ""}`);
  }
  if (hub.kids.length < MLK_KIDS_MIN) {
    console.log(
      `Classroom shelf is short by ${MLK_KIDS_MIN - hub.kids.length}. Pin kid-friendly ${edition.archiveYear} service stories in data/${edition.pinsFile} under kids, or add a story that passes the kid filter.`,
    );
  }
  if (pinList.length) {
    console.log("State pins:");
    for (const [code, slug] of pinList) console.log(`  ${code} ${slug}`);
  } else {
    console.log("State pins: none");
  }
  if (config.kids.length) {
    console.log("Classroom pins:");
    for (const slug of config.kids) console.log(`  ${slug}`);
  } else {
    console.log("Classroom pins: none");
  }
  if (config.exclude.length) {
    console.log("Excluded:");
    for (const slug of config.exclude) console.log(`  ${slug}`);
  }
  if (hub.pinErrors.length) {
    console.error("Pin problems:");
    for (const error of hub.pinErrors) console.error(`- ${error}`);
    process.exitCode = 1;
  }
  console.log("Covered:");
  for (const slot of hub.covered) {
    console.log(`  ${slot.state.code} ${slot.story?.slug ?? ""}${slot.pinned ? " (pinned)" : ""}`);
  }
  console.log(`Missing: ${hub.gaps.length}`);
  for (const slot of hub.gaps) console.log(slot.state.name);
}
