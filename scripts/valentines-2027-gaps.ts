import { getPublishedStories } from "../lib/stories";
import { buildValentinesHub, loadValentinesEditorConfig } from "../lib/valentines-2027";

const config = loadValentinesEditorConfig();
const hub = buildValentinesHub(getPublishedStories(), config);

console.log(`States: ${hub.stateCount}`);
console.log(`Kid-safe stories: ${hub.kids.length}`);
console.log(`Stories: ${hub.stories.length}`);
console.log(`Cards: ${hub.cards.length}`);

if (hub.groups.length) {
  console.log("States with a story:");
  for (const group of hub.groups) {
    console.log(`  ${group.state.code} ${group.state.name} (${group.stories.length})`);
  }
}

if (hub.other.length) {
  console.log("Outside the states:");
  for (const group of hub.other) console.log(`  ${group.label} (${group.stories.length})`);
}

if (hub.pinErrors.length) {
  console.error("Pin problems:");
  for (const error of hub.pinErrors) console.error(`- ${error}`);
  process.exitCode = 1;
}
