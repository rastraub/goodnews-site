import { getCategory } from "../lib/categories";
import { NEW_YEAR_PATH } from "../lib/new-year";
import { goodNeighborPath } from "../lib/good-neighbor";
import { ballotMonths } from "../lib/good-neighbor-data";
import { getCountry } from "../lib/countries";
import { countryIsIndexable, hubPathsForStory } from "../lib/hubs";
import { kidPlaceForStory } from "../lib/kids";
import { explainerPaths } from "../lib/explainers";
import { BRIEFING_PATH, loadBriefings } from "../lib/briefing";
import { loadAnnouncementDays, MORNING_ANNOUNCEMENTS_PATH } from "../lib/morning-announcements";
import { BEDTIME_PATH, bedtimePages, isBedtimeIndexable } from "../lib/bedtime";
import { LARGE_PRINT_ABOUT_PATH, LARGE_PRINT_PATH, indexableLargePrintEditions, listLargePrintEditions } from "../lib/large-print";
import { indexNowKey, indexNowKeyLocation } from "../lib/indexnow";
import { getOutletForStory } from "../lib/outlets";
import { isWithinHours } from "../lib/seo";
import { getPublishedStories } from "../lib/stories";
import { getStateByCode } from "../lib/states";
import { BINGO_PATH, BREAK_INDEX_PATH, listBreakEditions } from "../lib/break-pack";

import { CAREGIVERS_PATH, editionsToPrerender } from "../lib/caregivers";
import { CLASSROOM_INDEX_PATH, packsToPrerender } from "../lib/classroom-pack";
import { SERVICE_HOURS_PATH, TEENS_INDEX_PATH, teensToPrerender } from "../lib/teens";

import { COACHES_INDEX_PATH, coachPacksToPrerender } from "../lib/coaches-pack";

import { FAITH_FEED_PATH, FAITH_INDEX_PATH, bulletinsToPrerender } from "../lib/faith";
import { GIFT_PATH } from "../lib/gift";

import { HOMESCHOOL_INDEX_PATH, homeschoolToPrerender } from "../lib/homeschool";
import { WORD_SEARCH_INDEX_PATH, wordSearchesToPrerender } from "../lib/word-search";
import { indexesToPrerender } from "../lib/good-news-index";
import { allOnThisDayPaths, ON_THIS_DAY_INDEX_PATH } from "../lib/on-this-day";
import { quizzesToPrerender } from "../lib/quiz";
import { TABLE_TALK_PATH } from "../lib/table-talk";
import { THANKS_PATH } from "../lib/thanks";
import { FIRST_BABIES_2027_PATH, getFirstBabies2027Hub } from "../lib/first-babies-2027";
import { FIRST_RESPONDERS_DAY_PATH } from "../lib/first-responders-day";
import { AMBASSADOR_CERTIFICATE_PATH, AMBASSADORS_PATH, shoutoutsPath } from "../lib/ambassador-tip";
import { indexableShoutoutMonths } from "../lib/kindness-ambassadors";
import { getKindnessChallenges } from "../lib/kindness";
import { STARTERS_FEED_PATH, STARTERS_INDEX_PATH } from "../lib/starter-path";
import { getStarterWeeks } from "../lib/starters";

import { KUDOS_PATH } from "../lib/kudos";
import { loadSpanishEditions } from "../lib/spanish-editions";
import { adventIndexablePaths, getAdventCalendar } from "../lib/advent";
import { CALENDAR_PATH } from "../lib/calendar-path";
import { indexableCalendarPaths } from "../lib/good-news-calendar";
import { VETERANS_DAY_PATH } from "../lib/veterans-day";
import { WORLD_KINDNESS_PATH } from "../lib/world-kindness-day";
import { SOLSTICE_PATH } from "../lib/solstice";
import { LIBRARIES_PATH } from "../lib/libraries";
import { digestsToPrerender, WORKPLACE_PATH, WORKPLACE_RSS_PATH } from "../lib/workplace";
import { mountainDay, weeksToPrerender } from "../lib/weeks";
import { listWebStories } from "../lib/web-stories";
import { PRESS_PATH } from "../lib/press";
import { newsBreakBanner, siteConfig } from "../site.config";
import { yearNumbersPath } from "../lib/year-numbers";
import { YEAR_IN_REVIEW_EDITIONS, YEAR_IN_REVIEW_INDEX_PATH, yearInReviewIndexable, yearInReviewIndexPublic, yearInReviewPath } from "../lib/year-in-review";
import { GOOD_NEWS_MAP_PATH } from "../lib/map-path";
import { TOP5_CARD_PATH } from "../lib/top5-card";

const STATIC_PATHS = ["/", TOP5_CARD_PATH, newsBreakBanner.path, "/sitemap.xml", "/news-sitemap.xml", "/llms.txt", "/llms-full.txt", "/rss.xml", "/smartnews.xml", "/atom.xml", "/feeds", "/about", "/editorial-standards", "/corrections", "/contact", "/local", "/world", "/world/rss.xml", "/week", "/week/this-week", "/week/rss.xml", "/follow-ups", "/follow-ups/rss.xml", "/quiz", "/kids", "/kids/rss.xml", "/kids/print", BEDTIME_PATH, CLASSROOM_INDEX_PATH, "/classroom/this-week", "/kindness-challenge", AMBASSADORS_PATH, AMBASSADOR_CERTIFICATE_PATH, MORNING_ANNOUNCEMENTS_PATH, BRIEFING_PATH, LARGE_PRINT_PATH, LARGE_PRINT_ABOUT_PATH, "/topics", "/featured", "/widgets", "/good-news-index", GOOD_NEWS_MAP_PATH, THANKS_PATH, TABLE_TALK_PATH, "/sources", "/web-stories", ON_THIS_DAY_INDEX_PATH, "/giving-tuesday", VETERANS_DAY_PATH, WORLD_KINDNESS_PATH, SOLSTICE_PATH, FIRST_RESPONDERS_DAY_PATH, CALENDAR_PATH, "/good-neighbor", "/good-neighbor/winners", "/heroes", "/es", "/es/buenas-noticias", "/es/rss.xml", "/wire", "/wire/feed.xml", "/wire/feed.json", "/wire/kids/feed.xml", "/wire/kids/feed.json", WORKPLACE_PATH, WORKPLACE_RSS_PATH, LIBRARIES_PATH, PRESS_PATH, CAREGIVERS_PATH, HOMESCHOOL_INDEX_PATH, WORD_SEARCH_INDEX_PATH, FAITH_INDEX_PATH, FAITH_FEED_PATH, GIFT_PATH, COACHES_INDEX_PATH, KUDOS_PATH, STARTERS_INDEX_PATH, STARTERS_FEED_PATH, TEENS_INDEX_PATH, SERVICE_HOURS_PATH, BREAK_INDEX_PATH, BINGO_PATH];

async function main() {
  if (process.env.VERCEL_ENV !== "production") {
    console.log("IndexNow skipped outside a production deploy.");
    return;
  }

  const urls = new Set(STATIC_PATHS.map((path) => (path === "/" ? siteConfig.url : `${siteConfig.url}${path}`)));
  if (yearInReviewIndexPublic()) {
    urls.add(`${siteConfig.url}${YEAR_IN_REVIEW_INDEX_PATH}`);
    for (const edition of YEAR_IN_REVIEW_EDITIONS) {
      if (yearInReviewIndexable(edition.year)) {
        urls.add(`${siteConfig.url}${yearInReviewPath(edition.year)}`);
        urls.add(`${siteConfig.url}${yearNumbersPath(edition.year)}`);
      }
    }
  }
  urls.add(`${siteConfig.url}${NEW_YEAR_PATH}`);
  if (getFirstBabies2027Hub().indexable) urls.add(`${siteConfig.url}${FIRST_BABIES_2027_PATH}`);
  for (const path of explainerPaths()) urls.add(`${siteConfig.url}${path}`);
  for (const week of weeksToPrerender()) urls.add(`${siteConfig.url}${week.path}`);
  for (const digest of digestsToPrerender()) urls.add(`${siteConfig.url}${digest.path}`);
  for (const edition of indexesToPrerender()) urls.add(`${siteConfig.url}${edition.path}`);
  for (const pack of packsToPrerender()) urls.add(`${siteConfig.url}${pack.path}`);
  for (const edition of listBreakEditions()) urls.add(`${siteConfig.url}${edition.path}`);

  for (const edition of teensToPrerender()) urls.add(`${siteConfig.url}${edition.path}`);

  for (const pack of coachPacksToPrerender()) urls.add(`${siteConfig.url}${pack.path}`);

  for (const bulletin of bulletinsToPrerender()) urls.add(`${siteConfig.url}${bulletin.path}`);

  for (const pack of homeschoolToPrerender()) urls.add(`${siteConfig.url}${pack.path}`);
  for (const puzzle of wordSearchesToPrerender()) urls.add(`${siteConfig.url}${puzzle.path}`);
  for (const edition of editionsToPrerender()) urls.add(`${siteConfig.url}${edition.path}`);
  for (const quiz of quizzesToPrerender()) urls.add(`${siteConfig.url}${quiz.path}`);
  for (const path of allOnThisDayPaths()) urls.add(`${siteConfig.url}${path}`);
  for (const path of indexableCalendarPaths()) urls.add(`${siteConfig.url}${path}`);
  for (const path of adventIndexablePaths(getAdventCalendar(mountainDay()))) urls.add(`${siteConfig.url}${path}`);
  for (const month of ballotMonths()) urls.add(`${siteConfig.url}${goodNeighborPath(month)}`);
  for (const challenge of getKindnessChallenges()) urls.add(`${siteConfig.url}${challenge.path}`);
  for (const week of getStarterWeeks()) urls.add(`${siteConfig.url}${week.path}`);
  for (const month of indexableShoutoutMonths()) urls.add(`${siteConfig.url}${shoutoutsPath(month)}`);
  for (const edition of loadSpanishEditions()) urls.add(`${siteConfig.url}${edition.path}`);
  const recent = getPublishedStories().filter((story) => isWithinHours(story.date, 48));
  for (const edition of listWebStories()) {
    if (isWithinHours(edition.date, 48)) urls.add(`${siteConfig.url}${edition.path}`);
  }
  for (const briefing of loadBriefings()) {
    if (isWithinHours(briefing.date, 48)) urls.add(`${siteConfig.url}${briefing.path}`);
  }
  for (const edition of indexableLargePrintEditions(listLargePrintEditions())) {
    if (isWithinHours(edition.date, 48)) urls.add(`${siteConfig.url}${edition.path}`);
  }
  for (const night of bedtimePages()) {
    if (isBedtimeIndexable(night.date, mountainDay()) && isWithinHours(night.date, 48)) {
      urls.add(`${siteConfig.url}${night.path}`);
    }
  }
  for (const story of recent) {
    urls.add(`${siteConfig.url}/story/${story.slug}`);
    const outlet = getOutletForStory(story);
    if (outlet?.hasPage && outlet.pagePath) urls.add(`${siteConfig.url}${outlet.pagePath}`);
    const state = getStateByCode(story.state);
    if (state) urls.add(`${siteConfig.url}/state/${state.slug}`);
    const country = getCountry(story.country);
    if (country && countryIsIndexable(country.code)) urls.add(`${siteConfig.url}/country/${country.slug}`);
    for (const path of hubPathsForStory(story, { indexableOnly: true })) urls.add(`${siteConfig.url}${path}`);
    if (story.country !== "US") urls.add(`${siteConfig.url}/world`);
    if (getCategory(story.category)) urls.add(`${siteConfig.url}/category/${story.category}`);
    if (story.kidFriendly) {
      urls.add(`${siteConfig.url}/kids`);
      urls.add(`${siteConfig.url}/kids/print`);
      urls.add(`${siteConfig.url}${MORNING_ANNOUNCEMENTS_PATH}`);
      const announcement = loadAnnouncementDays().find((day) => day.date === story.date);
      if (announcement?.kind === "script" && announcement.script.indexable) {
        urls.add(`${siteConfig.url}${announcement.path}`);
      }
      const classroom = kidPlaceForStory(story);
      if (classroom) urls.add(`${siteConfig.url}${classroom}`);
      if (story.country === "US") {
        for (const extra of story.alsoStates) {
          const extraState = getStateByCode(extra);
          if (extraState) urls.add(`${siteConfig.url}/kids/state/${extraState.slug}`);
        }
      }
    }
  }

  const urlList = [...urls];
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(siteConfig.url).host,
      key: indexNowKey,
      keyLocation: indexNowKeyLocation(),
      urlList,
    }),
  });
  const body = await response.text();
  console.log(`IndexNow ${response.status} for ${urlList.length} URLs`);
  if (!response.ok) console.warn(body.slice(0, 500));
}

main().catch((error: unknown) => {
  console.warn("IndexNow ping failed.");
  console.warn(error instanceof Error ? error.message : error);
});
