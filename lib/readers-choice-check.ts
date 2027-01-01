/**
 * Readers' Choice checks, run from scripts/validate-stories.ts.
 * The Good Neighbor assertions stay in that script and are not edited here.
 */
import fs from "fs";
import os from "os";
import path from "path";
import { GET, POST } from "../app/(site)/api/readers-choice/route";
import sitemap from "../app/sitemap";
import { castFileVote, readFileCounts, voteMode } from "./good-neighbor-store";
import { getReadersChoiceFinalists, loadReadersChoiceEditorConfig } from "./readers-choice-data";
import {
  READERS_CHOICE_BADGE,
  READERS_CHOICE_BALLOT_KEY,
  READERS_CHOICE_CLOSE,
  READERS_CHOICE_CLOSED,
  READERS_CHOICE_FINALISTS,
  READERS_CHOICE_OPEN,
  READERS_CHOICE_PATH,
  READERS_CHOICE_RESULTS,
  READERS_CHOICE_SHARE_CAMPAIGN,
  READERS_CHOICE_ENABLED,
  READERS_CHOICE_SHARE_TEXT,
  READERS_CHOICE_THANKS,
  READERS_CHOICE_TIME_ZONE,
  oneLineSummary,
  rankReadersChoice,
  readersChoiceChosenLine,
  readersChoiceDay,
  readersChoicePhase,
  readersChoicePhaseOn,
  readersChoicePreviewDay,
  readersChoiceShareLinks,
  readersChoiceShareUrl,
  selectReadersChoiceFinalists,
  type ReadersChoiceEditorConfig,
} from "./readers-choice";
import { getPublishedStories } from "./stories";
import { mountainDay } from "./weeks";
import { yearInReviewBlockReason, type YearReviewStory } from "./year-in-review";
import { siteConfig } from "@/site.config";

const emptyConfig: ReadersChoiceEditorConfig = { pin: [], exclude: [] };

function setNodeEnv(value: string | undefined) {
  const env = process.env as { NODE_ENV?: string };
  if (value === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = value;
}

function story(partial: Partial<YearReviewStory> & Pick<YearReviewStory, "slug" | "title" | "date">): YearReviewStory {
  return {
    dek: "A neighbor gave a free afternoon to the block.",
    city: "Ada",
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "community",
    tags: ["neighbors"],
    sourceName: "Example News",
    sourceUrl: "https://example.com/story",
    image: "/images/stories/example.webp",
    imageAlt: "A neighbor on a sidewalk",
    ...partial,
  };
}

function phaseAt(iso: string) {
  return readersChoicePhase(readersChoiceDay(new Date(iso)));
}

export async function assertReadersChoice() {
  const savedAsOf = process.env.READERS_CHOICE_AS_OF;
  delete process.env.READERS_CHOICE_AS_OF;

  if (READERS_CHOICE_TIME_ZONE !== "America/Denver") throw new Error("Readers' Choice should use Mountain Time.");
  if (READERS_CHOICE_OPEN !== "2026-12-15" || READERS_CHOICE_CLOSE !== "2026-12-29" || READERS_CHOICE_RESULTS !== "2026-12-31") {
    throw new Error("Readers' Choice dates drifted from December 15, 29, and 31.");
  }
  if (READERS_CHOICE_THANKS !== "Thanks, your vote is in") throw new Error("The thanks line drifted.");
  if (READERS_CHOICE_CLOSED !== "Voting closed, winner announced Dec 31.") throw new Error("The closed line drifted.");
  if (readersChoiceChosenLine("Example") !== "Chosen by Example readers") throw new Error("The winner line should name the readers.");
  if (READERS_CHOICE_BADGE !== "Readers' Choice: Good News Story of 2026") throw new Error("The story badge drifted.");
  if (READERS_CHOICE_PATH !== "/readers-choice/2026") throw new Error("The ballot path drifted.");
  if (READERS_CHOICE_ENABLED) {
    throw new Error("Readers' Choice stays gated off until a real vote has run.");
  }
  if (readersChoicePhaseOn() !== "hidden") {
    throw new Error("A gated Readers' Choice ballot should stay hidden.");
  }
  if (/^\d{4}-\d{2}$/.test(READERS_CHOICE_BALLOT_KEY)) {
    throw new Error("The year ballot id would collide with a Good Neighbor month.");
  }

  if (phaseAt("2026-12-15T06:59:00.000Z") !== "hidden") throw new Error("Dec 14 at 23:59 Mountain Time should stay unpublished.");
  if (phaseAt("2026-12-15T07:00:00.000Z") !== "open") throw new Error("Dec 15 at 00:00 Mountain Time should open the vote.");
  if (phaseAt("2026-12-30T06:59:00.000Z") !== "open") throw new Error("Dec 29 at 23:59 Mountain Time should still accept votes.");
  if (phaseAt("2026-12-30T07:00:00.000Z") !== "closed") throw new Error("Dec 30 at 00:00 Mountain Time should close the vote.");
  if (phaseAt("2026-12-31T06:59:00.000Z") !== "closed") throw new Error("Dec 30 at 23:59 Mountain Time should still wait for the winner.");
  if (phaseAt("2026-12-31T07:00:00.000Z") !== "results") throw new Error("Dec 31 at 00:00 Mountain Time should show the winner.");

  if (oneLineSummary("  Neighbors   fixed the roof. They stayed for soup.") !== "Neighbors fixed the roof.") {
    throw new Error("The ballot summary should be the first sentence.");
  }
  const long = oneLineSummary("A ".repeat(120));
  if (long.length > 160 || !long.endsWith("…")) throw new Error("A long summary should stay on one line.");

  const shareUrl = readersChoiceShareUrl();
  const share = readersChoiceShareLinks(shareUrl, READERS_CHOICE_SHARE_TEXT);
  if (!shareUrl.startsWith(siteConfig.url) || !shareUrl.includes(READERS_CHOICE_PATH)) {
    throw new Error("The share link should stay on this site.");
  }
  if (!shareUrl.includes("utm_source=share") || !shareUrl.includes(`utm_campaign=${READERS_CHOICE_SHARE_CAMPAIGN}`)) {
    throw new Error("Share links should carry the Readers' Choice campaign.");
  }
  if (!share.x.startsWith("https://twitter.com/intent/tweet?") || !share.x.includes(encodeURIComponent(shareUrl))) {
    throw new Error("X should use an intent link with the campaign URL.");
  }
  if (!share.facebook.includes(encodeURIComponent(shareUrl)) || !share.whatsapp.includes(encodeURIComponent(shareUrl))) {
    throw new Error("Facebook and WhatsApp should share the campaign URL.");
  }
  if (share.copy !== shareUrl) throw new Error("Copy link should copy the campaign URL.");

  const nominees = [
    { slug: "ada", date: "2026-03-01" },
    { slug: "bea", date: "2026-04-02" },
    { slug: "cam", date: "2026-05-03" },
  ];
  if (rankReadersChoice(nominees, { ada: 9 }, { phase: "open", editorWinner: "bea" }).ranking.length) {
    throw new Error("A winner should stay hidden while voting is open.");
  }
  if (rankReadersChoice(nominees, { ada: 2, bea: 2 }, { phase: "results" }).winner !== "ada") {
    throw new Error("A tie should go to the earlier story.");
  }
  if (rankReadersChoice(nominees, { ada: 4, bea: 9, cam: 1 }, { phase: "results", editorWinner: "ada" }).ranking.join() !== "ada,bea,cam") {
    throw new Error("An editor winner should lead, then the next tallies.");
  }
  if (rankReadersChoice(nominees, { ada: 4 }, { phase: "results", editorWinner: "bea" }).ranking.join() !== "bea,ada") {
    throw new Error("A story with no votes should not be listed as a runner-up.");
  }
  if (rankReadersChoice(nominees, {}, { phase: "results" }).ranking.length) {
    throw new Error("No votes and no editor winner should name nobody.");
  }

  const plain = story({ slug: "plain-lunch", title: "A neighbor gave a free lunch", date: "2026-03-02" });
  const featured = story({
    slug: "featured-lunch",
    title: "A neighbor gave a free dinner",
    date: "2026-03-20",
    featured: true,
  });
  const blocked = story({ slug: "bad-shooting", title: "A shooting nearby", dek: "A shooting nearby kept people home.", date: "2026-03-03" });
  const january = Array.from({ length: 12 }, (_, index) =>
    story({
      slug: `jan-meal-${index}`,
      title: `A neighbor gave meal ${index} away`,
      date: `2026-01-${String(index + 1).padStart(2, "0")}`,
      featured: true,
    }),
  );
  const june = story({ slug: "june-book", title: "A neighbor gave a book", date: "2026-06-02", featured: true });
  const spread = selectReadersChoiceFinalists([...january, june], { monthPicks: [], listed: [] }, emptyConfig);
  if (spread.errors.length) throw new Error(spread.errors.join("; "));
  if (spread.finalists.length !== 10 || !spread.finalists.some((item) => item.slug === "june-book")) {
    throw new Error("Automatic finalists should keep a second month on the ballot.");
  }
  const pinned = selectReadersChoiceFinalists([plain, featured, blocked], { monthPicks: [], listed: [] }, { pin: ["plain-lunch"], exclude: [] });
  if (pinned.finalists[0]?.slug !== "plain-lunch" || !pinned.finalists[0]?.pinned) {
    throw new Error("An editor pin should lead the selection.");
  }
  if (pinned.finalists.some((item) => item.slug === "bad-shooting")) throw new Error("A blocked story should stay off the automatic ballot.");
  const forced = selectReadersChoiceFinalists([plain, blocked], { monthPicks: [], listed: [] }, { pin: ["bad-shooting"], exclude: [] });
  if (!forced.errors.some((error) => error.includes("bad-shooting")) || forced.finalists.some((item) => item.slug === "bad-shooting")) {
    throw new Error("A pin cannot bypass the Year in Review content filter.");
  }
  const dropped = selectReadersChoiceFinalists([plain, featured], { monthPicks: [featured], listed: [featured] }, { pin: [], exclude: ["featured-lunch"] });
  if (dropped.finalists.some((item) => item.slug === "featured-lunch")) throw new Error("An exclude should remove a Year in Review pick.");

  const config = loadReadersChoiceEditorConfig();
  if (config.pin.length || config.exclude.length || config.winner) {
    throw new Error("The committed Readers' Choice file should leave the automatic picks in place.");
  }
  const live = getReadersChoiceFinalists();
  if (live.finalists.length !== READERS_CHOICE_FINALISTS) {
    throw new Error(`Readers' Choice should list ${READERS_CHOICE_FINALISTS} finalists.`);
  }
  const published = getPublishedStories();
  const bySlug = new Map(published.map((item) => [item.slug, item]));
  const months = new Set<string>();
  let previousDate = "";
  for (const finalist of live.finalists) {
    const source = bySlug.get(finalist.slug);
    if (!source || !source.date.startsWith("2026")) throw new Error(`${finalist.slug} is not a 2026 story.`);
    if (yearInReviewBlockReason(source)) throw new Error(`${finalist.slug} is on the ballot but blocked.`);
    if (!finalist.image || !finalist.title || !finalist.place || !finalist.summary) {
      throw new Error(`${finalist.slug} is missing a card field.`);
    }
    if (previousDate && finalist.date < previousDate) throw new Error("Finalists should be shown in date order.");
    previousDate = finalist.date;
    months.add(finalist.date.slice(0, 7));
  }
  if (months.size < 2) throw new Error(`Finalists should span more than one month, got ${[...months].join(", ")}.`);
  console.log(`Readers' Choice 2026: ${live.finalists.map((item) => item.slug).join(", ")}`);

  const urls = sitemap().map((entry) => entry.url);
  const listed = urls.some((url) => url.endsWith(READERS_CHOICE_PATH));
  const realPhase = readersChoicePhaseOn();
  if (realPhase === "hidden" ? listed : !listed) {
    throw new Error("The sitemap should include Readers' Choice only once the page is public.");
  }

  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  const review = fs.readFileSync(path.join(process.cwd(), "app/(site)/year-in-review/[year]/page.tsx"), "utf8");
  const storyPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/story/[slug]/page.tsx"), "utf8");
  if (!home.includes("ReadersChoiceStrip")) throw new Error("The homepage should offer the Readers' Choice strip.");
  if (!review.includes("ReadersChoiceCallout")) throw new Error("The year in review should offer the Readers' Choice callout.");
  if (!storyPage.includes("ReadersChoiceBadge") || !storyPage.includes("readersChoiceMarkFor")) {
    throw new Error("A winning story should be able to show the Readers' Choice badge.");
  }

  const previous = {
    node: process.env.NODE_ENV,
    flag: process.env.GOOD_NEIGHBOR_VOTES,
    salt: process.env.GOOD_NEIGHBOR_IP_SALT,
    file: process.env.GOOD_NEIGHBOR_VOTE_FILE,
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rc-"));
  const file = path.join(dir, "votes.json");
  const voter = "11111111-1111-4111-8111-111111111111";
  const other = "33333333-3333-4333-8333-333333333333";
  try {
    setNodeEnv("development");
    const now = new Date("2026-12-09T18:00:00.000Z");
    if (readersChoiceDay(now, "2026-12-20") !== "2026-12-20") throw new Error("A dev server should honor ?asOf=.");
    if (readersChoicePreviewDay(now, "2026-12-20") !== "2026-12-20") throw new Error("The preview day should be sent to the vote API.");
    process.env.READERS_CHOICE_AS_OF = "2026-12-30";
    if (readersChoiceDay(now) !== "2026-12-30") throw new Error("READERS_CHOICE_AS_OF should preview a day in development.");
    if (readersChoiceDay(now, "2026-12-15") !== "2026-12-15") throw new Error("?asOf= should win over the env override.");
    delete process.env.READERS_CHOICE_AS_OF;
    setNodeEnv("production");
    process.env.READERS_CHOICE_AS_OF = "2026-12-31";
    if (readersChoiceDay(now, "2026-12-31") !== mountainDay(now)) throw new Error("Production should ignore the date override.");
    if (readersChoicePreviewDay(now, "2026-12-31") !== "") throw new Error("Production should not advertise a preview day.");
    delete process.env.READERS_CHOICE_AS_OF;
    setNodeEnv("development");

    process.env.GOOD_NEIGHBOR_VOTES = "file";
    process.env.GOOD_NEIGHBOR_IP_SALT = "test-salt-0123456789";
    process.env.GOOD_NEIGHBOR_VOTE_FILE = file;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    if (voteMode() !== "file") throw new Error("A file store with a salt should turn shared votes on.");
    const neighbor = await castFileVote({
      month: "2026-10",
      slug: "ada",
      voterId: voter,
      nomineeSlugs: ["ada", "bea"],
      open: true,
    });
    const yearVote = await castFileVote({
      month: READERS_CHOICE_BALLOT_KEY,
      slug: "bea",
      voterId: voter,
      nomineeSlugs: ["ada", "bea"],
      open: true,
    });
    if (!neighbor.ok || neighbor.duplicate || !yearVote.ok || yearVote.duplicate) {
      throw new Error("The same browser should be able to vote in Good Neighbor and Readers' Choice.");
    }
    const neighborCounts = readFileCounts("2026-10");
    const yearCounts = readFileCounts(READERS_CHOICE_BALLOT_KEY);
    if (neighborCounts.ada !== 1 || neighborCounts.bea || yearCounts.bea !== 1 || yearCounts.ada) {
      throw new Error("The two ballots should keep separate totals.");
    }

    const slug = live.finalists[0]?.slug;
    if (!slug) throw new Error("Readers' Choice needs a finalist to vote for.");
    if (!READERS_CHOICE_ENABLED) {
      const gated = await GET(
        new Request("http://localhost:3000/api/readers-choice?asOf=2026-12-20", { headers: { "x-forwarded-for": "203.0.113.80" } }),
      );
      if (gated.status !== 404) throw new Error("A gated Readers' Choice API should stay unpublished.");
      const gatedVote = await POST(
        new Request("http://localhost:3000/api/readers-choice", {
          method: "POST",
          headers: { "content-type": "application/json", origin: "http://localhost:3000", "x-forwarded-for": "203.0.113.81" },
          body: JSON.stringify({ slug, voterId: other, previewDay: "2026-12-20" }),
        }),
      );
      if (gatedVote.status !== 404) throw new Error("A gated Readers' Choice ballot should not accept votes.");
    } else {
    const openGet = await GET(
      new Request("http://localhost:3000/api/readers-choice?asOf=2026-12-20", { headers: { "x-forwarded-for": "203.0.113.80" } }),
    );
    const openBody = (await openGet.json()) as { phase?: string; winner?: unknown; ranking?: unknown; enabled?: boolean };
    const openText = JSON.stringify(openBody);
    if (!openGet.ok || openBody.phase !== "open" || openBody.winner || (Array.isArray(openBody.ranking) && openBody.ranking.length)) {
      throw new Error("An open ballot should not name a winner.");
    }
    if (openText.includes("counts") || openText.includes(voter)) throw new Error("Open totals should not be in the response.");

    const headers = { "content-type": "application/json", origin: "http://localhost:3000", "x-forwarded-for": "203.0.113.81" };
    const honeypot = await POST(
      new Request("http://localhost:3000/api/readers-choice", {
        method: "POST",
        headers: { ...headers, "x-forwarded-for": "203.0.113.86" },
        body: JSON.stringify({ slug, voterId: other, company: "spam", previewDay: "2026-12-20" }),
      }),
    );
    const honeypotBody = (await honeypot.json()) as { ignored?: boolean };
    if (!honeypot.ok || !honeypotBody.ignored) throw new Error("A filled honeypot should be ignored.");
    const evil = await POST(
      new Request("http://localhost:3000/api/readers-choice", {
        method: "POST",
        headers: { ...headers, origin: "https://evil.example", "x-forwarded-for": "203.0.113.85" },
        body: JSON.stringify({ slug, voterId: voter, previewDay: "2026-12-20" }),
      }),
    );
    if (evil.status !== 403) throw new Error("A cross-origin vote should be refused.");

    const first = await POST(
      new Request("http://localhost:3000/api/readers-choice", {
        method: "POST",
        headers,
        body: JSON.stringify({ slug, voterId: other, previewDay: "2026-12-20" }),
      }),
    );
    const firstBody = (await first.json()) as { ok?: boolean; duplicate?: boolean; choice?: string; counts?: unknown };
    if (!first.ok || !firstBody.ok || firstBody.duplicate || firstBody.choice !== slug || firstBody.counts) {
      throw new Error("The first Readers' Choice vote should count once and hide the tally.");
    }
    const again = await POST(
      new Request("http://localhost:3000/api/readers-choice", {
        method: "POST",
        headers: { ...headers, "x-forwarded-for": "203.0.113.82" },
        body: JSON.stringify({ slug: live.finalists[1]?.slug, voterId: other, previewDay: "2026-12-20" }),
      }),
    );
    const againBody = (await again.json()) as { duplicate?: boolean; choice?: string };
    if (!again.ok || !againBody.duplicate || againBody.choice !== slug) {
      throw new Error("A second vote from the same browser should keep the first choice.");
    }
    const raw = fs.readFileSync(file, "utf8");
    if (raw.includes(other) || raw.includes("203.0.113.81")) throw new Error("The vote file should not store a voter id or an IP address.");
    if (readFileCounts("2026-10").ada !== 1) throw new Error("A Readers' Choice vote should not change the Good Neighbor tally.");

    const closed = await POST(
      new Request("http://localhost:3000/api/readers-choice", {
        method: "POST",
        headers: { ...headers, "x-forwarded-for": "203.0.113.84" },
        body: JSON.stringify({ slug, voterId: "44444444-4444-4444-8444-444444444444", previewDay: "2026-12-30" }),
      }),
    );
    if (closed.status !== 403) throw new Error("A closed ballot should reject a vote.");
    const results = await GET(
      new Request("http://localhost:3000/api/readers-choice?asOf=2026-12-31", { headers: { "x-forwarded-for": "203.0.113.83" } }),
    );
    const resultsBody = (await results.json()) as { phase?: string; winner?: string; ranking?: string[] };
    const resultsText = JSON.stringify(resultsBody);
    if (!results.ok || resultsBody.phase !== "results" || resultsBody.winner !== slug || resultsBody.ranking?.[0] !== slug) {
      throw new Error("Results day should name the story with the vote.");
    }
    if (resultsText.includes("counts") || resultsText.includes(other)) throw new Error("Results should not publish a tally or a voter id.");
    }

    setNodeEnv("production");
    const ignored = await GET(
      new Request(`http://localhost:3000/api/readers-choice?asOf=2026-12-31`, { headers: { "x-forwarded-for": "203.0.113.88" } }),
    );
    if (realPhase === "hidden" && ignored.status !== 404) throw new Error("Production should ignore ?asOf= and keep the page unpublished.");
    if (realPhase !== "hidden") {
      const ignoredBody = (await ignored.json()) as { phase?: string };
      if (ignoredBody.phase !== realPhase) throw new Error("Production should ignore ?asOf=.");
    }
  } finally {
    setNodeEnv(previous.node);
    if (previous.flag === undefined) delete process.env.GOOD_NEIGHBOR_VOTES;
    else process.env.GOOD_NEIGHBOR_VOTES = previous.flag;
    if (previous.salt === undefined) delete process.env.GOOD_NEIGHBOR_IP_SALT;
    else process.env.GOOD_NEIGHBOR_IP_SALT = previous.salt;
    if (previous.file === undefined) delete process.env.GOOD_NEIGHBOR_VOTE_FILE;
    else process.env.GOOD_NEIGHBOR_VOTE_FILE = previous.file;
    if (previous.url === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = previous.url;
    if (previous.token === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = previous.token;
    if (savedAsOf === undefined) delete process.env.READERS_CHOICE_AS_OF;
    else process.env.READERS_CHOICE_AS_OF = savedAsOf;
    fs.rmSync(dir, { recursive: true, force: true });
  }

  if (voteMode() !== "off") throw new Error("The vote flag should be restored after the Readers' Choice store test.");
}
