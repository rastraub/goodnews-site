import fs from "fs";
import path from "path";
import sitemap from "../app/sitemap";
import { activeHomepageBanner, emptyBannerFlags, pickHomepageBanner } from "../lib/homepage-banner";
import { getPublishedStories, type Story } from "../lib/stories";
import {
  VALENTINES_CARD_MAX,
  VALENTINES_CARD_MIN,
  VALENTINES_CARD_PROMPTS,
  VALENTINES_PATH,
  VALENTINES_PRINT_PATH,
  VALENTINES_SHARE,
  buildValentinesHub,
  getValentinesHub,
  loadValentinesEditorConfig,
  parseValentinesEditorConfig,
  valentinesBannerVisible,
  valentinesBlockReason,
  valentinesBlurb,
  valentinesJsonLd,
  valentinesLane,
  valentinesStoryQualifies,
} from "../lib/valentines-2027";

export function assertValentines2027() {
  const published = getPublishedStories();
  const base = published.find((story) => story.country === "US" && story.state);
  if (!base) throw new Error("Expected a US story to clone for the Valentine's hub checks.");
  const empty = { pin: [] as string[], exclude: [] as string[] };

  function fixture(extra: Partial<Story> & Pick<Story, "slug" | "title" | "dek">): Story {
    return {
      ...base,
      draft: false,
      country: "US",
      state: "CO",
      alsoStates: [],
      category: "community",
      tags: ["neighbors"],
      body: "Neighbors cleared a walk and nobody was asked for money.",
      kidFriendly: false,
      kidSummary: undefined,
      kidQuestions: undefined,
      featured: false,
      top5: undefined,
      date: "2026-06-01",
      emphasis: undefined,
      correction: undefined,
      place: undefined,
      city: "Denver",
      imageAlt: "A shovel leaning against a porch step",
      imageCaption: "Illustrative photo of a shovel. This is not the Denver walk.",
      ...extra,
    } as Story;
  }

  const shovel = fixture({
    slug: "co-shovel",
    title: "Neighbors shoveled a driveway in Denver",
    dek: "A teen cleared the walk for an older neighbor after the storm.",
    tags: ["neighbors", "seniors"],
  });
  if (valentinesLane(shovel) !== "yard") throw new Error("A shoveled driveway should match the yard lane.");
  if (!valentinesStoryQualifies(shovel, empty)) throw new Error("A neighbor snow story should qualify.");

  const porch = fixture({
    slug: "co-porch",
    title: "Volunteers rebuilt a porch for a veteran",
    dek: "The crew repaired the porch and the ramp at no cost.",
    tags: ["home-repairs", "veterans"],
  });
  if (valentinesLane(porch) !== "home") throw new Error("A rebuilt porch should match the home lane.");

  const fire = fixture({
    slug: "co-fire",
    title: "Firefighters carried a neighbor off a porch roof",
    dek: "Crews brought the family out after a porch fire.",
    category: "heroes",
    tags: ["firefighters", "first-responders"],
  });
  if (!valentinesBlockReason(fire)) throw new Error("An on-duty porch rescue should stay off the hub.");
  const blockedPin = buildValentinesHub([fire, shovel], { pin: ["co-fire"], exclude: [] });
  if (!blockedPin.pinErrors.some((error) => error.includes("co-fire"))) {
    throw new Error("A pin should not put a blocked story back on the hub.");
  }
  if (blockedPin.stories.some((story) => story.slug === "co-fire")) {
    throw new Error("The blocked pin should not be listed.");
  }

  const dropped = buildValentinesHub([shovel], { pin: [], exclude: ["co-shovel"] });
  if (dropped.stories.length) throw new Error("An exclude slug should leave the story off the hub.");

  const missing = buildValentinesHub([], { pin: ["missing-slug"], exclude: ["missing-too"] });
  if (missing.pinErrors.length < 2) throw new Error("Unknown pin and exclude slugs should fail.");

  for (const value of [{ pin: ["Not A Slug"], exclude: [] }, { pin: ["dup", "dup"], exclude: [] }, { extra: true }]) {
    let threw = false;
    try {
      parseValentinesEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Valentine's config should reject ${JSON.stringify(value)}`);
  }
  if (parseValentinesEditorConfig({ pin: [], exclude: [] }).pin.length !== 0) {
    throw new Error("An empty editor file should keep both lists.");
  }

  if (!valentinesBannerVisible(new Date("2027-02-01T07:00:00Z")) || !valentinesBannerVisible(new Date("2027-02-16T06:59:00Z"))) {
    throw new Error("The Valentine's banner should show from February 1 through February 15, 2027, America/Denver.");
  }
  if (
    valentinesBannerVisible(new Date("2027-02-01T06:59:00Z")) ||
    valentinesBannerVisible(new Date("2027-02-16T07:00:00Z")) ||
    valentinesBannerVisible(new Date("2026-02-14T19:00:00Z"))
  ) {
    throw new Error("The Valentine's banner should stay off outside February 1 through February 15, 2027.");
  }
  if (activeHomepageBanner(new Date("2027-02-08T19:00:00Z")) !== "valentines") {
    throw new Error("Love Thy Neighbor should take the homepage slot during its window.");
  }
  if (activeHomepageBanner(new Date("2027-01-31T19:00:00Z")) === "valentines") {
    throw new Error("The Valentine's banner should stay down on January 31, 2027.");
  }
  const flags = emptyBannerFlags();
  flags.valentines = true;
  if (pickHomepageBanner(flags, "2027-02-08") !== "valentines") throw new Error("A lone Valentine's banner should show.");

  const config = loadValentinesEditorConfig();
  const live = getValentinesHub();
  const rebuilt = buildValentinesHub(published, config);
  if (live.pinErrors.length || rebuilt.pinErrors.length) {
    throw new Error(`Valentine's 2027 config: ${[...live.pinErrors, ...rebuilt.pinErrors].join("; ")}`);
  }
  if (live.stories.length < 8) throw new Error("The hub should render real archive stories.");
  if (live.stateCount !== live.groups.length || live.stateCount < 8) {
    throw new Error(`The hub should count the states it covers, got ${live.stateCount}.`);
  }
  if (live.kids.length < VALENTINES_CARD_MIN) throw new Error("The hub needs a kid-safe set.");
  if (live.cards.length < VALENTINES_CARD_MIN || live.cards.length > VALENTINES_CARD_MAX) {
    throw new Error(`The kit should have ${VALENTINES_CARD_MIN} to ${VALENTINES_CARD_MAX} cards, got ${live.cards.length}.`);
  }
  if (VALENTINES_CARD_PROMPTS.length < VALENTINES_CARD_MAX) throw new Error("The kit needs a prompt for every card.");
  if (!VALENTINES_CARD_PROMPTS[0].startsWith("Something that made me smile this week")) {
    throw new Error("The first card prompt should be the smile line.");
  }
  if (!VALENTINES_CARD_PROMPTS.some((prompt) => prompt.startsWith("A good-news story I want to share with you"))) {
    throw new Error("A card prompt should invite a good-news story.");
  }
  const seenCards = new Set<string>();
  for (const card of live.cards) {
    if (seenCards.has(card.story.slug)) throw new Error(`${card.story.slug} is on two cards.`);
    seenCards.add(card.story.slug);
    const summary = card.story.kidSummary?.replace(/\s+/g, " ").trim() ?? "";
    if (!summary.startsWith(card.blurb) || card.blurb !== valentinesBlurb(summary)) {
      throw new Error(`${card.story.slug} card blurb is not a verbatim kid summary.`);
    }
  }
  for (const item of live.kids) {
    if (!item.story.kidFriendly || item.question !== item.story.kidQuestions?.[0]) {
      throw new Error(`${item.story.slug} discussion question is not the story's first question.`);
    }
  }
  for (const story of live.stories) {
    if (valentinesBlockReason(story)) throw new Error(`${story.slug} is on the hub but matches the content filter.`);
    if (!valentinesStoryQualifies(story, config)) throw new Error(`${story.slug} is on the hub without qualifying.`);
  }
  if (!live.imageStory || !live.stories.some((story) => story.slug === live.imageStory?.slug)) {
    throw new Error("The social image has to be a story that is actually on the hub.");
  }
  if (VALENTINES_SHARE.length > 200) throw new Error("The share text should stay short enough to post.");

  const schema = valentinesJsonLd(live);
  const node = schema["@graph"][0] as { "@type": string[] };
  if (!node["@type"].includes("Article") || !node["@type"].includes("CollectionPage")) {
    throw new Error("The Valentine's hub schema should be an Article and a CollectionPage.");
  }
  const printSchema = valentinesJsonLd(live, VALENTINES_PRINT_PATH);
  const printNode = printSchema["@graph"][0] as { headline?: string };
  if (printNode.headline !== "Valentines for a Senior Center") {
    throw new Error("The print page schema should use the kit title.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(VALENTINES_PATH)) || !urls.some((url) => url.endsWith(VALENTINES_PRINT_PATH))) {
    throw new Error("The sitemap should include the Valentine's hub and the print kit.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("VALENTINES_PATH") || !indexNow.includes("VALENTINES_PRINT_PATH")) {
    throw new Error("IndexNow should ping the Valentine's hub and the print kit.");
  }
  const llms = fs.readFileSync(path.join(process.cwd(), "lib/llms.ts"), "utf8");
  if (!llms.includes("VALENTINES_PATH") || !llms.includes("VALENTINES_PRINT_PATH")) {
    throw new Error("llms.txt should list the Valentine's hub and the print kit.");
  }
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("ValentinesBanner")) throw new Error("The homepage should mount the Valentine's banner.");
  for (const file of ["app/(site)/kids/browse.tsx", "app/(site)/classroom/page.tsx"]) {
    const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!source.includes('href="/valentines/2027"')) throw new Error(`${file} should link the Valentine's hub.`);
  }
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/valentines/2027/page.tsx"), "utf8");
  const kit = fs.readFileSync(path.join(process.cwd(), "app/(site)/valentines/2027/print/page.tsx"), "utf8");
  if (!page.includes("Love Thy Neighbor") || !page.includes("valentinesJsonLd") || !page.includes("siteConfig.editor.name")) {
    throw new Error("The hub page should use the title, schema, and the masthead byline.");
  }
  for (const phrase of ["Call the senior center", "care home", "no glitter", "first names only", "does not contact"]) {
    if (!kit.toLowerCase().includes(phrase.toLowerCase())) throw new Error(`The kit is missing “${phrase}”.`);
  }
  if (!kit.includes("Something that made me smile") && !kit.includes("VALENTINES_CARD_PROMPTS") && !kit.includes("card.prompt")) {
    throw new Error("The kit should print the fill-in prompts.");
  }
  if (page.includes("Jane ") || page.includes("By John") || kit.includes("Jane ") || kit.includes("By John")) {
    throw new Error("Valentine's pages should use the public masthead, not a personal name.");
  }
  console.log(`Valentine's 2027: ${live.stories.length} stories, ${live.stateCount} states, ${live.kids.length} kid-safe, ${live.cards.length} cards.`);
}
