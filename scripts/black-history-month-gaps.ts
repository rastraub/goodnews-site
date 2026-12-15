import { buildBlackHistoryMonthHub, loadBlackHistoryMonthPins } from "../lib/black-history-month";
import { getPublishedStories } from "../lib/stories";

const pins = loadBlackHistoryMonthPins();
const hub = buildBlackHistoryMonthHub(getPublishedStories(), pins);
const pinList = Object.entries(pins.pins);

console.log(
  `Black History Month 2027: ${hub.coveredCount} of ${hub.coveredCount + hub.gaps.length} places have a qualifying story.`,
);
if (pinList.length) {
  console.log("Pins:");
  for (const [code, slug] of pinList) {
    const slugs = Array.isArray(slug) ? slug.join(", ") : slug;
    console.log(`  ${code} ${slugs}`);
  }
} else {
  console.log("Pins: none");
}
if (pins.exclude.length) {
  console.log(`Excluded: ${pins.exclude.join(", ")}`);
}
if (hub.pinErrors.length) {
  console.error("Pin problems:");
  for (const error of hub.pinErrors) console.error(`- ${error}`);
  process.exitCode = 1;
}
console.log("Covered:");
for (const group of hub.stateGroups) {
  const slugs = group.stories.map((pick) => pick.story.slug).join(", ");
  console.log(`  ${group.state.code} ${slugs}`);
}
console.log(`History Made Here: ${hub.history.length}`);
for (const pick of hub.history) console.log(`  ${pick.story.slug}`);
console.log(`Classroom stories: ${hub.classroom.length}`);
console.log(`Missing: ${hub.gaps.length}`);
for (const state of hub.gaps) console.log(state.name);
