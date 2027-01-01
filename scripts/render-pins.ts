/**
 * Render one pin of each type and check that it is a 1000x1500 PNG.
 * Also checks the Save link shape. Does not call Pinterest.
 *
 *   npm run pins
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { getPublishedExplainers } from "../lib/explainers";
import { renderPinImage } from "../lib/pin-card";
import { packsToPrerender } from "../lib/classroom-pack";
import {
  PIN_HEIGHT,
  PIN_WIDTH,
  bingoPin,
  fitPinTitle,
  kidStoryPin,
  pinterestSaveHref,
  resolvePin,
  storyPin,
  type PinRecord,
  type PinType,
} from "../lib/pins";
import { getKidStories } from "../lib/kids";
import { getPublishedStories } from "../lib/stories";

const BANNED = ["pinit.js", "pinimg.com", "ct.pinterest.com", "assets.pinterest.com"];

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function scanBanned() {
  const roots = ["app", "components", "lib", "docs"].map((dir) => path.join(process.cwd(), dir));
  const hits: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(ts|tsx|js|mjs|css)$/.test(entry.name)) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const needle of BANNED) {
        if (text.includes(needle)) hits.push(`${path.relative(process.cwd(), full)} contains ${needle}`);
      }
    }
  }
  for (const root of roots) walk(root);
  if (hits.length) throw new Error(`Pinterest script hosts must stay off the site:\n- ${hits.join("\n- ")}`);
}

async function render(pin: PinRecord) {
  const response = await renderPinImage(pin);
  assert(response.ok, `${pin.imagePath} returned ${response.status}`);
  assert(response.headers.get("content-type")?.includes("image/png"), `${pin.imagePath} should be a PNG`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(bytes).metadata();
  assert(meta.format === "png", `${pin.imagePath} decoded as ${meta.format ?? "unknown"}`);
  assert(meta.width === PIN_WIDTH && meta.height === PIN_HEIGHT, `${pin.imagePath} is ${meta.width}x${meta.height}, expected ${PIN_WIDTH}x${PIN_HEIGHT}`);
  console.log(`${pin.type.padEnd(11)} ${pin.imagePath} ${bytes.length} bytes${pin.photo ? " photo" : " text"}`);
  return bytes.length;
}

function sample(type: PinType): PinRecord {
  if (type === "classroom") {
    const pack = packsToPrerender().at(-1);
    assert(pack, "No classroom pack to sample");
    const pin = resolvePin("classroom", pack.start);
    assert(pin, `Classroom pin missing for ${pack.start}`);
    return pin;
  }
  if (type === "printable") {
    const pin = resolvePin("printable", "kindness-bingo");
    assert(pin && !pin.photo, "Kindness Bingo should be a text card");
    return pin;
  }
  if (type === "explainer") {
    const explainer = getPublishedExplainers()[0];
    assert(explainer, "No explainer to sample");
    const pin = resolvePin("explainer", explainer.slug);
    assert(pin && !pin.photo, `Explainer pin missing for ${explainer.slug}`);
    return pin;
  }
  if (type === "kids") {
    const story = getKidStories()[0];
    assert(story, "No kid story to sample");
    const pin = resolvePin("kids", story.slug);
    assert(pin, `Kids pin missing for ${story.slug}`);
    return pin;
  }
  const story = getPublishedStories().find((item) => !item.kidFriendly);
  assert(story, "No regular story to sample");
  const pin = resolvePin("story", story.slug);
  assert(pin, `Story pin missing for ${story.slug}`);
  assert(!resolvePin("kids", story.slug), "A story that is not kid-ready should not get a kids pin");
  return pin;
}

function checkSaveLink(pin: PinRecord) {
  const href = pinterestSaveHref(pin);
  assert(href.startsWith("https://www.pinterest.com/pin/create/button/?"), "Save link should use the pin create URL");
  assert(!href.includes("pinit"), "Save link should not reference pinit.js");
  const params = new URL(href).searchParams;
  const page = new URL(params.get("url") ?? "");
  assert(page.searchParams.get("utm_source") === "pinterest", "Page URL should set utm_source=pinterest");
  assert(page.searchParams.get("utm_medium") === "social", "Page URL should set utm_medium=social");
  assert(page.searchParams.get("utm_campaign") === "pin", "Page URL should set utm_campaign=pin");
  const media = params.get("media") ?? "";
  assert(media.endsWith(pin.imagePath), "Media URL should be the pin image");
  assert(params.get("description") === pin.saveText, "Description should be the pin save text");
}

async function main() {
  scanBanned();
  const long = fitPinTitle("Word ".repeat(80));
  assert(long.text.length <= 121, "A long pin title should be shortened");
  assert(!long.text.endsWith(" "), "A shortened title should not end on a space");

  assert(resolvePin("story", "not-a-real-story") === undefined, "Unknown stories should not get a pin");
  assert(resolvePin("nope", "kindness-bingo") === undefined, "Unknown pin types should not resolve");
  assert(bingoPin().pagePath === "/kindness-bingo", "Bingo pin should point at the bingo page");

  const kid = getKidStories()[0];
  assert(kid, "No kid story");
  assert(kidStoryPin(kid.slug)?.type === "kids", "A classroom story should resolve as a kids pin");
  assert(storyPin(kid).type === "story", "The same story should still resolve as a regular story pin");

  const types: PinType[] = ["classroom", "printable", "explainer", "kids", "story"];
  let photoBytes = 0;
  let textBytes = 0;
  for (const type of types) {
    const pin = sample(type);
    checkSaveLink(pin);
    const bytes = await render(pin);
    if (pin.photo) photoBytes = Math.max(photoBytes, bytes);
    else textBytes = Math.max(textBytes, bytes);
  }
  assert(photoBytes > textBytes, "A pin with a story photo should be a larger file than a text card");
  console.log("Pin samples are 1000x1500 PNGs.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
