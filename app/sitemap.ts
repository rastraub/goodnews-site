import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { ballotMonths, getBallot } from "@/lib/good-neighbor-data";
import { editionMonth } from "@/lib/good-neighbor";
import { READERS_CHOICE_PATH, readersChoicePhaseOn } from "@/lib/readers-choice";
import { kidPlaces } from "@/lib/kids";
import { ADVENT_PATH, adventIndexablePaths, getAdventCalendar } from "@/lib/advent";
import { GIVING_TUESDAY_PATH, getGivingGuide } from "@/lib/giving-tuesday";
import { getHubIndex, indexableHubs } from "@/lib/hubs";
import { BRIEFING_PATH, indexableBriefings, loadBriefings } from "@/lib/briefing";
import { indexableAnnouncementDays, loadAnnouncementDays, MORNING_ANNOUNCEMENTS_PATH } from "@/lib/morning-announcements";
import {
  LARGE_PRINT_ABOUT_PATH,
  LARGE_PRINT_PATH,
  indexableLargePrintEditions,
  listLargePrintEditions,
  pickFeaturedLargePrint,
} from "@/lib/large-print";
import { absoluteUrl } from "@/lib/seo";
import { explainerModifiedDate, explainerPath, EXPLAINER_INDEX_PATH, getPublishedExplainers } from "@/lib/explainers";
import { FIRST_BABIES_2027_PATH, getFirstBabies2027Hub } from "@/lib/first-babies-2027";
import { FIRST_RESPONDERS_DAY_PATH, getFirstRespondersDayHub } from "@/lib/first-responders-day";
import { getOutlets } from "@/lib/outlets";
import { FOLLOW_UPS_PATH, followUpEntries, storyContentDate } from "@/lib/follow-ups";
import { getPublishedStories } from "@/lib/stories";
import { TOP5_CARD_PATH } from "@/lib/top5-card";
import { STATES } from "@/lib/states";
import { parseMonthDaySlug } from "@/lib/calendar-day";
import { BINGO_PATH, BREAK_INDEX_PATH, getBreakPack, listBreakEditions } from "@/lib/break-pack";

import { CAREGIVERS_PATH, editionsToPrerender } from "@/lib/caregivers";
import { CLASSROOM_INDEX_PATH, packsToPrerender } from "@/lib/classroom-pack";
import { countdownIndexable, countdownPath, COUNTDOWN_EDITIONS, getClassroomCountdown } from "@/lib/classroom-countdown";
import { SERVICE_HOURS_PATH, TEENS_INDEX_PATH, teensToPrerender } from "@/lib/teens";

import { COACHES_INDEX_PATH, coachPacksToPrerender } from "@/lib/coaches-pack";

import { FAITH_INDEX_PATH, bulletinsToPrerender } from "@/lib/faith";
import { GIFT_PATH } from "@/lib/gift";

import { HOMESCHOOL_INDEX_PATH, homeschoolToPrerender } from "@/lib/homeschool";
import { WORD_SEARCH_INDEX_PATH, wordSearchesToPrerender } from "@/lib/word-search";
import { indexesToPrerender } from "@/lib/good-news-index";
import { allOnThisDayPaths, getOnThisDay, onThisDayLastModified, ON_THIS_DAY_INDEX_PATH, onThisDayUpdated } from "@/lib/on-this-day";
import { quizzesToPrerender } from "@/lib/quiz";
import { AMBASSADOR_CERTIFICATE_PATH, AMBASSADORS_PATH, shoutoutsPath } from "@/lib/ambassador-tip";
import { indexableShoutoutMonths } from "@/lib/kindness-ambassadors";
import { getKindnessChallenges } from "@/lib/kindness";
import { STARTERS_INDEX_PATH } from "@/lib/starter-path";
import { getStarterWeeks } from "@/lib/starters";

import { filterKudos, kudosExcludeErrors, KUDOS_PATH, loadKudosExclude } from "@/lib/kudos";
import { TABLE_TALK_PATH, tableTalkDeck } from "@/lib/table-talk";
import { THANKS_PATH, thanksBoard } from "@/lib/thanks";
import { GOOD_NEWS_MAP_PATH } from "@/lib/map-path";
import { calendarSitemapEntries } from "@/lib/good-news-calendar";
import { getVeteransDayHub, VETERANS_DAY_PATH } from "@/lib/veterans-day";
import { getWorldKindnessDayHub, WORLD_KINDNESS_PATH } from "@/lib/world-kindness-day";
import { getSolstice, SOLSTICE_PATH } from "@/lib/solstice";
import { loadSpanishEditions } from "@/lib/spanish-editions";
import { LIBRARIES_PATH } from "@/lib/libraries";
import { digestsToPrerender, WORKPLACE_PATH } from "@/lib/workplace";
import { BEDTIME_PATH, indexableBedtimeNights } from "@/lib/bedtime";
import { mountainDay, weeksToPrerender } from "@/lib/weeks";
import { listWebStories } from "@/lib/web-stories";
import { PRESS_PATH } from "@/lib/press";
import { newsBreakBanner } from "@/site.config";
import { getYearNumbersSheet, yearNumbersPath } from "@/lib/year-numbers";
import {
  getYearInReview,
  YEAR_IN_REVIEW_EDITIONS,
  YEAR_IN_REVIEW_INDEX_PATH,
  yearInReviewIndexable,
  yearInReviewIndexPublic,
  yearInReviewPath,
} from "@/lib/year-in-review";
import { getNewYear, NEW_YEAR_PATH } from "@/lib/new-year";

const STATIC_PAGES: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: TOP5_CARD_PATH, changeFrequency: "daily", priority: 0.7 },
  { path: newsBreakBanner.path, changeFrequency: "daily", priority: 0.8 },
  { path: "/local", changeFrequency: "daily", priority: 0.8 },
  { path: "/heroes", changeFrequency: "daily", priority: 0.7 },
  { path: "/kids", changeFrequency: "daily", priority: 0.6 },
  { path: "/kindness-challenge", changeFrequency: "weekly", priority: 0.7 },
  { path: AMBASSADORS_PATH, changeFrequency: "monthly", priority: 0.6 },
  { path: AMBASSADOR_CERTIFICATE_PATH, changeFrequency: "yearly", priority: 0.5 },
  { path: "/kids/print", changeFrequency: "daily", priority: 0.5 },
  { path: MORNING_ANNOUNCEMENTS_PATH, changeFrequency: "daily", priority: 0.6 },
  { path: BRIEFING_PATH, changeFrequency: "daily", priority: 0.6 },
  { path: "/topics", changeFrequency: "daily", priority: 0.6 },
  { path: "/sources", changeFrequency: "daily", priority: 0.6 },
  { path: "/stories", changeFrequency: "daily", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: PRESS_PATH, changeFrequency: "monthly", priority: 0.5 },
  { path: "/editorial-standards", changeFrequency: "monthly", priority: 0.6 },
  { path: "/corrections", changeFrequency: "weekly", priority: 0.5 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  { path: "/submit", changeFrequency: "yearly", priority: 0.4 },
  { path: "/subscribe", changeFrequency: "yearly", priority: 0.4 },
  { path: GIFT_PATH, changeFrequency: "weekly", priority: 0.5 },
  { path: "/help", changeFrequency: "weekly", priority: 0.4 },
  { path: "/feeds", changeFrequency: "monthly", priority: 0.4 },
  { path: "/wire", changeFrequency: "daily", priority: 0.6 },
  { path: "/featured", changeFrequency: "daily", priority: 0.5 },
  { path: "/widgets", changeFrequency: "daily", priority: 0.4 },
  { path: "/membership", changeFrequency: "yearly", priority: 0.3 },
  { path: "/partner", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
];

function bump(map: Map<string, string>, key: string | undefined, date: string) {
  if (!key) return;
  const current = map.get(key);
  if (!current || date > current) map.set(key, date);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const stories = getPublishedStories();
  const hubs = getHubIndex();
  const latestState = new Map<string, string>();
  const latestCategory = new Map<string, string>();
  let siteLatest: string | undefined;
  let worldLatest: string | undefined;

  for (const story of stories) {
    if (!siteLatest || story.date > siteLatest) siteLatest = story.date;
    bump(latestCategory, story.category, story.date);
    if (story.country !== "US") {
      if (!worldLatest || story.date > worldLatest) worldLatest = story.date;
    }
    if (story.country === "US" && story.state) {
      bump(latestState, story.state, story.date);
      for (const extra of story.alsoStates) bump(latestState, extra, story.date);
    }
  }

  const weeks = weeksToPrerender();
  const workplaceDigests = digestsToPrerender();
  const newestWorkplace = workplaceDigests[workplaceDigests.length - 1];
  const newestWeek = weeks[weeks.length - 1];
  const indexes = indexesToPrerender();
  const newestIndex = indexes[indexes.length - 1];
  const packs = packsToPrerender();
  const newestPack = packs[packs.length - 1];
  const teenWeeks = teensToPrerender();
  const newestTeen = teenWeeks[teenWeeks.length - 1];

  const coachPacks = coachPacksToPrerender();
  const newestCoachPack = coachPacks[coachPacks.length - 1];

  const faithWeeks = bulletinsToPrerender();
  const newestFaith = faithWeeks[faithWeeks.length - 1];

  const caregiverEditions = editionsToPrerender();
  const newestCaregiver = caregiverEditions[caregiverEditions.length - 1];
  const thanks = thanksBoard(stories);
  const tableTalk = tableTalkDeck(stories);
  const tableTalkLatest = tableTalk.cards.reduce<string | undefined>((latest, card) => {
    return !latest || card.story.date > latest ? card.story.date : latest;
  }, undefined);
  const thanksLatest = thanks.slots.reduce<string | undefined>((latest, slot) => {
    const date = slot.story?.date;
    if (!date) return latest;
    return !latest || date > latest ? date : latest;
  }, undefined);
  const quizzes = quizzesToPrerender();
  const newestQuiz = quizzes[quizzes.length - 1];
  const giving = getGivingGuide();
  const givingLatest = giving.picks.reduce<string | undefined>((latest, pick) => {
    if (!latest || pick.date > latest) return pick.date;
    return latest;
  }, undefined);
  const veterans = getVeteransDayHub();
  const kindnessDay = getWorldKindnessDayHub();
  const solstice = getSolstice();
  const responders = getFirstRespondersDayHub();
  const firstBabies = getFirstBabies2027Hub();
  const neighborMonths = ballotMonths();
  const neighborCurrent = editionMonth();
  const neighborLatest = getBallot(neighborCurrent)?.nominees[0]?.date ?? siteLatest;
  const spanishEditions = loadSpanishEditions();
  const newestSpanish = spanishEditions[spanishEditions.length - 1];
  const newestFollowUp = followUpEntries(stories)[0]?.update.date;
  const breakEditions = listBreakEditions();
  const breakPacks = breakEditions.map((edition) => getBreakPack(edition.slug));
  const breakLatest = breakPacks.reduce<string | undefined>((latest, pack) => {
    for (const story of pack.stories) {
      if (!latest || story.date > latest) latest = story.date;
    }
    return latest;
  }, undefined);

  const kudosConfig = loadKudosExclude();
  const kudosErrors = kudosExcludeErrors(stories, kudosConfig);
  if (kudosErrors.length) throw new Error(`Kudos exclude list:\n- ${kudosErrors.join("\n- ")}`);
  const kudosLatest = filterKudos(stories, kudosConfig.exclude)[0]?.date;

  const yearReviews = YEAR_IN_REVIEW_EDITIONS.filter((edition) => yearInReviewIndexable(edition.year)).map((edition) =>
    getYearInReview(edition.year),
  );
  const newYear = getNewYear();

  return [
    ...STATIC_PAGES.map((page) => ({
      url: absoluteUrl(page.path),
      lastModified: siteLatest,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    {
      url: absoluteUrl(KUDOS_PATH),
      lastModified: kudosLatest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    {
      url: absoluteUrl(FOLLOW_UPS_PATH),
      lastModified: newestFollowUp ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    {
      url: absoluteUrl(GIVING_TUESDAY_PATH),
      lastModified: givingLatest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    ...adventIndexablePaths(getAdventCalendar(mountainDay())).map((path) => ({
      url: absoluteUrl(path),
      lastModified: siteLatest,
      changeFrequency: (path === ADVENT_PATH ? "daily" : "weekly") as "daily" | "weekly",
      priority: path === ADVENT_PATH ? 0.7 : 0.5,
    })),
    {
      url: absoluteUrl(VETERANS_DAY_PATH),
      lastModified: veterans.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl(WORLD_KINDNESS_PATH),
      lastModified: kindnessDay.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl(SOLSTICE_PATH),
      lastModified: solstice.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl(FIRST_RESPONDERS_DAY_PATH),
      lastModified: responders.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...(firstBabies.indexable
      ? [
          {
            url: absoluteUrl(FIRST_BABIES_2027_PATH),
            lastModified: firstBabies.latest ?? siteLatest,
            changeFrequency: "daily" as const,
            priority: 0.7,
          },
        ]
      : []),
    ...(yearInReviewIndexPublic()
      ? [
          {
            url: absoluteUrl(YEAR_IN_REVIEW_INDEX_PATH),
            lastModified: yearReviews.reduce<string | undefined>((latest, review) => {
              if (!review.latest) return latest;
              return !latest || review.latest > latest ? review.latest : latest;
            }, siteLatest),
            changeFrequency: "yearly" as const,
            priority: 0.5,
          },
        ]
      : []),
    ...yearReviews.flatMap((review) => {
      const numbers = getYearNumbersSheet(review.year);
      return [
        {
          url: absoluteUrl(yearInReviewPath(review.year)),
          lastModified: review.latest ?? siteLatest,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        },
        {
          url: absoluteUrl(yearNumbersPath(review.year)),
          lastModified: numbers.latest ?? review.latest ?? siteLatest,
          changeFrequency: "weekly" as const,
          priority: 0.6,
        },
      ];
    }),
    {
      url: absoluteUrl("/world"),
      ...(worldLatest ? { lastModified: worldLatest } : {}),
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: absoluteUrl(NEW_YEAR_PATH),
      lastModified: newYear.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl("/good-neighbor"),
      lastModified: neighborLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl("/good-neighbor/winners"),
      lastModified: neighborLatest,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    ...neighborMonths
      .filter((month) => month !== neighborCurrent)
      .map((month) => ({
        url: absoluteUrl(`/good-neighbor/${month}`),
        lastModified: getBallot(month)?.nominees[0]?.date ?? neighborLatest,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ...(readersChoicePhaseOn() === "hidden"
      ? []
      : [
          {
            url: absoluteUrl(READERS_CHOICE_PATH),
            lastModified: siteLatest,
            changeFrequency: "daily" as const,
            priority: 0.7,
          },
        ]),
    {
      url: absoluteUrl("/week"),
      lastModified: newestWeek?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl(WORKPLACE_PATH),
      lastModified: newestWorkplace?.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    {
      url: absoluteUrl(LIBRARIES_PATH),
      lastModified: siteLatest,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    ...workplaceDigests
      .slice()
      .reverse()
      .map((digest) => ({
        url: absoluteUrl(digest.path),
        lastModified: digest.latest,
        changeFrequency: (digest.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: digest.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(THANKS_PATH),
      lastModified: thanksLatest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    {
      url: absoluteUrl(TABLE_TALK_PATH),
      lastModified: tableTalkLatest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    {
      url: absoluteUrl(GOOD_NEWS_MAP_PATH),
      lastModified: siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.8,
    },
    ...weeks
      .slice()
      .reverse()
      .map((week) => ({
        url: absoluteUrl(week.path),
        lastModified: week.latest,
        changeFrequency: (week.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: week.inProgress ? 0.7 : 0.6,
      })),
    {
      url: absoluteUrl("/good-news-index"),
      lastModified: newestIndex?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    ...indexes
      .slice()
      .reverse()
      .map((edition) => ({
        url: absoluteUrl(edition.path),
        lastModified: edition.latest,
        changeFrequency: (edition.inProgress ? "daily" : "monthly") as "daily" | "monthly",
        priority: edition.inProgress ? 0.7 : 0.6,
      })),
    {
      url: absoluteUrl("/es"),
      lastModified: newestSpanish?.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    {
      url: absoluteUrl("/es/buenas-noticias"),
      lastModified: newestSpanish?.latest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...spanishEditions
      .slice()
      .reverse()
      .map((edition) => ({
        url: absoluteUrl(edition.path),
        lastModified: edition.latest,
        changeFrequency: (edition.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: edition.inProgress ? 0.7 : 0.6,
      })),
    {
      url: absoluteUrl(CLASSROOM_INDEX_PATH),
      lastModified: newestPack?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...COUNTDOWN_EDITIONS.filter((edition) => countdownIndexable(edition.year)).map((edition) => {
      const countdown = getClassroomCountdown(edition.year);
      return {
        url: absoluteUrl(countdownPath(edition.year)),
        lastModified: countdown.latest ?? siteLatest,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      };
    }),
    ...packs
      .slice()
      .reverse()
      .map((pack) => ({
        url: absoluteUrl(pack.path),
        lastModified: pack.latest,
        changeFrequency: (pack.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: pack.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(BREAK_INDEX_PATH),
      lastModified: breakLatest ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...breakPacks.map((pack) => ({
      url: absoluteUrl(pack.path),
      lastModified: pack.stories.reduce<string | undefined>((latest, story) => {
        return !latest || story.date > latest ? story.date : latest;
      }, undefined) ?? siteLatest,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    {
      url: absoluteUrl(BINGO_PATH),
      lastModified: breakLatest ?? siteLatest,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {

      url: absoluteUrl(TEENS_INDEX_PATH),
      lastModified: newestTeen?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...teenWeeks
      .slice()
      .reverse()
      .map((edition) => ({
        url: absoluteUrl(edition.path),
        lastModified: edition.latest,
        changeFrequency: (edition.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: edition.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(COACHES_INDEX_PATH),
      lastModified: newestCoachPack?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...coachPacks
      .slice()
      .reverse()
      .map((pack) => ({
        url: absoluteUrl(pack.path),
        lastModified: pack.latest,
        changeFrequency: (pack.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: pack.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(FAITH_INDEX_PATH),
      lastModified: newestFaith?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...faithWeeks
      .slice()
      .reverse()
      .map((bulletin) => ({
        url: absoluteUrl(bulletin.path),
        lastModified: bulletin.latest,
        changeFrequency: (bulletin.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: bulletin.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(HOMESCHOOL_INDEX_PATH),
      lastModified: homeschoolToPrerender().at(-1)?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...homeschoolToPrerender()
      .slice()
      .reverse()
      .map((pack) => ({
        url: absoluteUrl(pack.path),
        lastModified: pack.latest,
        changeFrequency: (pack.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: pack.inProgress ? 0.6 : 0.5,
      })),
    {

      url: absoluteUrl(WORD_SEARCH_INDEX_PATH),
      lastModified: wordSearchesToPrerender().at(-1)?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...wordSearchesToPrerender()
      .slice()
      .reverse()
      .map((puzzle) => ({
        url: absoluteUrl(puzzle.path),
        lastModified: puzzle.latest,
        changeFrequency: (puzzle.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: puzzle.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(CAREGIVERS_PATH),
      lastModified: newestCaregiver?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...caregiverEditions
      .slice()
      .reverse()
      .map((edition) => ({
        url: absoluteUrl(edition.path),
        lastModified: edition.latest,
        changeFrequency: (edition.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: edition.inProgress ? 0.6 : 0.5,
      })),
    {
      url: absoluteUrl(SERVICE_HOURS_PATH),
      lastModified: newestTeen?.latest ?? siteLatest,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {

      url: absoluteUrl("/quiz"),
      lastModified: newestQuiz?.latest ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    ...quizzes
      .slice()
      .reverse()
      .map((quiz) => ({
        url: absoluteUrl(quiz.path),
        lastModified: quiz.latest,
        changeFrequency: (quiz.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: quiz.inProgress ? 0.7 : 0.6,
      })),
    ...getKindnessChallenges()
      .slice()
      .reverse()
      .map((challenge) => ({
        url: absoluteUrl(challenge.path),
        lastModified: challenge.story.date > challenge.week ? challenge.story.date : challenge.week,
        changeFrequency: "weekly" as const,
        priority: challenge.status === "this-week" ? 0.7 : 0.6,
      })),
    ...starterSitemapEntries(siteLatest),
    ...indexableShoutoutMonths().map((month) => ({
      url: absoluteUrl(shoutoutsPath(month)),
      lastModified: `${month}-01`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...CATEGORIES.map((category) => ({
      url: absoluteUrl(`/category/${category.slug}`),
      lastModified: latestCategory.get(category.slug) ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...STATES.map((state) => ({
      url: absoluteUrl(`/state/${state.slug}`),
      lastModified: latestState.get(state.code) ?? siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...hubs.countries.filter((country) => country.indexable).map((country) => ({
      url: absoluteUrl(`/country/${country.slug}`),
      lastModified: country.latest,
      changeFrequency: "daily" as const,
      priority: country.code === "US" ? 0.7 : 0.6,
    })),
    ...kidPlaces().map((place) => ({
      url: absoluteUrl(place.path),
      lastModified: place.latest,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
    ...indexableAnnouncementDays(loadAnnouncementDays()).map((day) => ({
      url: absoluteUrl(day.path),
      lastModified: day.date,
      changeFrequency: (day.date === mountainDay() ? "daily" : "weekly") as "daily" | "weekly",
      priority: day.date === mountainDay() ? 0.6 : 0.5,
    })),
    ...indexableBriefings(loadBriefings()).map((briefing) => ({
      url: absoluteUrl(briefing.path),
      lastModified: briefing.date,
      changeFrequency: (briefing.date === mountainDay() ? "daily" : "weekly") as "daily" | "weekly",
      priority: briefing.date === mountainDay() ? 0.6 : 0.5,
    })),
    ...largePrintSitemapEntries(stories, siteLatest),
    ...bedtimeSitemapEntries(),
    ...indexableHubs(hubs).map((hub) => ({
      url: absoluteUrl(hub.path),
      lastModified: hub.latest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...getOutlets().flatMap((outlet) => {
      if (!outlet.pagePath) return [];
      return [
        {
          url: absoluteUrl(outlet.pagePath),
          lastModified: outlet.latest,
          changeFrequency: "weekly" as const,
          priority: 0.5,
        },
      ];
    }),
    ...stories.map((story) => ({
      url: absoluteUrl(`/story/${story.slug}`),
      lastModified: storyContentDate(story),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [absoluteUrl(story.image)],
    })),
    {
      url: absoluteUrl("/web-stories"),
      lastModified: siteLatest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    },
    ...listWebStories(stories).map((edition, index) => ({
      url: absoluteUrl(edition.path),
      lastModified: edition.modified,
      changeFrequency: (index === 0 ? "daily" : "weekly") as "daily" | "weekly",
      priority: index === 0 ? 0.6 : 0.5,
      images: [absoluteUrl(edition.posterPath)],
    })),
    ...explainerSitemapEntries(),
    ...calendarSitemapEntries(),
    {
      url: absoluteUrl(ON_THIS_DAY_INDEX_PATH),
      lastModified: siteLatest && siteLatest > onThisDayUpdated() ? siteLatest : onThisDayUpdated(),
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
    ...allOnThisDayPaths().map((path) => {
      const day = parseMonthDaySlug(path.slice("/on-this-day/".length));
      const seeded = day ? Boolean(getOnThisDay(day.month, day.day)) : false;
      return {
        url: absoluteUrl(path),
        lastModified: day ? onThisDayLastModified(day.month, day.day) : onThisDayUpdated(),
        changeFrequency: "weekly" as const,
        priority: seeded ? 0.6 : 0.4,
      };
    }),
  ];
}

function starterSitemapEntries(siteLatest: string | undefined): MetadataRoute.Sitemap {
  const weeks = getStarterWeeks();
  const newest = weeks[weeks.length - 1];
  const indexModified = newest?.latest ?? siteLatest;
  return [
    {
      url: absoluteUrl(STARTERS_INDEX_PATH),
      ...(indexModified ? { lastModified: indexModified } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...weeks
      .slice()
      .reverse()
      .map((week) => ({
        url: absoluteUrl(week.path),
        lastModified: week.latest,
        changeFrequency: (week.inProgress ? "daily" : "weekly") as "daily" | "weekly",
        priority: week.inProgress ? 0.7 : 0.6,
      })),
  ];
}

function bedtimeSitemapEntries(): MetadataRoute.Sitemap {
  const today = mountainDay();
  return [
    {
      url: absoluteUrl(BEDTIME_PATH),
      lastModified: today,
      changeFrequency: "daily",
      priority: 0.6,
    },
    ...indexableBedtimeNights().map((night) => ({
      url: absoluteUrl(night.path),
      lastModified: night.date,
      changeFrequency: (night.date === today ? "daily" : "weekly") as "daily" | "weekly",
      priority: night.date === today ? 0.6 : 0.5,
    })),
  ];
}

function largePrintSitemapEntries(stories: ReturnType<typeof getPublishedStories>, siteLatest: string | undefined): MetadataRoute.Sitemap {
  const editions = listLargePrintEditions(stories);
  const today = mountainDay();
  const featured = pickFeaturedLargePrint(editions, today);
  return [
    {
      url: absoluteUrl(LARGE_PRINT_PATH),
      lastModified: featured?.date ?? siteLatest,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: absoluteUrl(LARGE_PRINT_ABOUT_PATH),
      lastModified: featured?.date ?? siteLatest,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    ...indexableLargePrintEditions(editions).map((edition) => ({
      url: absoluteUrl(edition.path),
      lastModified: edition.date,
      changeFrequency: (edition.date === today ? "daily" : "weekly") as "daily" | "weekly",
      priority: edition.date === today ? 0.6 : 0.5,
    })),
  ];
}

function explainerSitemapEntries(): MetadataRoute.Sitemap {
  const explainers = getPublishedExplainers();
  const latest = explainers.reduce<string | undefined>((newest, explainer) => {
    const modified = explainerModifiedDate(explainer);
    return !newest || modified > newest ? modified : newest;
  }, undefined);
  return [
    {
      url: absoluteUrl(EXPLAINER_INDEX_PATH),
      ...(latest ? { lastModified: latest } : {}),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...explainers.map((explainer) => ({
      url: absoluteUrl(explainerPath(explainer.slug)),
      lastModified: explainerModifiedDate(explainer),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
