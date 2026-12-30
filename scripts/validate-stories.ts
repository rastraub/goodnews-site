import fs from "fs";
import os from "os";
import path from "path";
import {
  CLASSROOM_QUESTIONS,
  EXCLUSION_RULES,
  FIRST_RESPONDERS_DAY_PATH,
  FIRST_RESPONDERS_RESOLUTION_URL,
  THANK_YOU_LINKS,
  assignedRoles,
  buildFirstRespondersDayHub,
  emptyEditorConfig,
  exclusionLabel,
  firstRespondersDayInSeason,
  getFirstRespondersDayHub,
  isFirstResponderCandidate,
  loadFirstRespondersEditorConfig,
  parseFirstRespondersEditorConfig,
  readsAsPositive,
  storyQualifies,
} from "../lib/first-responders-day";
import {
  FIRST_BABIES_2027_PATH,
  FIRST_BABIES_2027_TAG,
  buildFirstBabies2027Hub,
  emptyFirstBabiesEditorConfig,
  firstBabyStreetAddress,
  getFirstBabies2027Hub,
  isFirstBaby2027Story,
  loadFirstBabiesEditorConfig,
  parseFirstBabiesEditorConfig,
  statesCoveredLabel,
} from "../lib/first-babies-2027";
import { CALENDAR_HUBS, CALENDAR_PATH } from "../lib/calendar-path";
import { GIVING_TUESDAY_PATH } from "../lib/giving-tuesday";
import {
  CALENDAR_ICS_PATH,
  buildIcs,
  calendarObservancePath,
  getCalendarView,
  getObservancePage,
} from "../lib/good-news-calendar";
import { THANKS_PATH } from "../lib/thanks";
import {
  buildTableTalkDeck,
  CLASSROOM_NOTE,
  GRATITUDE_ROUND,
  parseTableTalkEditorConfig,
  TABLE_TALK_BANNER_WINDOW,
  TABLE_TALK_MAX,
  TABLE_TALK_MIN,
  TABLE_TALK_PATH,
  TABLE_TALK_SHARE,
  tableTalkBannerVisible,
  tableTalkBlockReason,
  tableTalkDeck,
  tableTalkHarmReason,
  splitTableTalkSentences,
  tableTalkExcerpt,
  tableTalkQuestions,
  thanksgivingIso,
  type TableTalkStory,
} from "../lib/table-talk";
import { GET, POST } from "../app/(site)/api/good-neighbor/route";
import {
  badgeLabel,
  blockReason,
  selectNominees,
  voteShareText,
  votingOpen,
  winnerSlug,
  type GoodNeighborSource,
} from "../lib/good-neighbor";
import { loadGoodNeighborOverrides } from "../lib/good-neighbor-data";
import { castFileVote, countsFromRedis, requestIpHash, voteMode } from "../lib/good-neighbor-store";
import { beehiivPayload, buttondownPayload, buttondownTags, parseEmailInterest, parseStatePreference } from "../lib/email";
import { kudosCardText, kudosMailto, kudosSms } from "../lib/kudos-card-text";
import {
  KUDOS_CLASSROOM_NOTE,
  KUDOS_FALLBACK_HONOREE,
  KUDOS_PATH,
  filterKudos,
  honoreeForStory,
  kudosBlockReason,
  kudosExcludeErrors,
  kudosPath,
  loadKudosExclude,
  parseKudosExclude,
} from "../lib/kudos";
import { DIGEST_MIN_STORIES, buildStateDigest, parseDigestArgs } from "../lib/state-digest";
import { loadEnrichment, mergeStoryFields } from "../lib/enrichment";
import { FEED_LIMIT, SMARTNEWS_DESCRIPTION, feedCatalog, renderRss, renderSmartNews, storyHtml } from "../lib/feed";
import {
  WIRE_FEED_PATH,
  WIRE_JSON_PATH,
  WIRE_KIDS_FEED_PATH,
  WIRE_KIDS_JSON_PATH,
  WIRE_PATH,
  renderKidsWireJson,
  renderKidsWireRss,
  renderNationalWireJson,
  renderNationalWireRss,
  renderStateWireRss,
  renderWireJson,
  renderWireRss,
  wireMayIncludeImage,
  wireNewsletter,
} from "../lib/wire";
import { currentHelp, followUpEntries, FOLLOW_UPS_PATH, renderFollowUpsRss, storyContentDate } from "../lib/follow-ups";
import { feedImageReport } from "../lib/feed-image";
import { largeJpegPath, storyThumbPath } from "../lib/images";
import {
  ENFORCE_FROM,
  REUSE_WINDOW_DAYS,
  hashStoryImages,
  normalizeImageCreditUrl,
  photoReuseViolations,
  type PhotoReuseStory,
} from "../lib/photo-reuse";
import { citySlug } from "../lib/cities";
import { formatCityReport } from "../lib/city-report";
import {
  CLASSROOM_INDEX_DESCRIPTION,
  CLASSROOM_INDEX_PATH,
  CLASSROOM_INDEX_TITLE,
  PACK_SIZE,
  buildClassroomPacks,
  getClassroomPacks,
  isClassroomReady,
  packQuestions,
  packVocabulary,
  selectPackStories,
  whereInTheWorld,
  type PackCandidate,
} from "../lib/classroom-pack";
import {
  COUNTDOWN_DESCRIPTION,
  COUNTDOWN_EDITIONS,
  COUNTDOWN_LANES,
  COUNTDOWN_PREVIEW,
  COUNTDOWN_SECONDS,
  COUNTDOWN_SIZE,
  COUNTDOWN_TIME_ZONE,
  COUNTDOWN_TITLE,
  buildClassroomCountdown,
  countdownBlockReason,
  countdownCurrentPath,
  countdownIndexable,
  countdownLinked,
  countdownSeasonOver,
  countdownOneLiner,
  countdownPath,
  countdownPrompt,
  countdownReadAloud,
  getClassroomCountdown,
  isCountdownKidsDoingGood,
  isCountdownSpace,
  parseCountdownEditorConfig,
} from "../lib/classroom-countdown";
import { buildHubs, getHubIndex, indexableHubs, MAX_PRERENDERED_HUBS, MIN_CITY_INDEX_STORIES, MIN_HUB_STORIES, slugify, type HubStory } from "../lib/hubs";
import { getStateByCode } from "../lib/states";
import { assertKindnessHelpers, getKindnessChallenges, KINDNESS_INDEX_PATH } from "../lib/kindness";
import { assertStarterHelpers } from "../lib/starters";
import { getKidStories, kidPlaces, storyOfTheDay } from "../lib/kids";
import {
  FAITH_FEED_PATH,
  FAITH_INDEX_DESCRIPTION,
  FAITH_INDEX_PATH,
  FAITH_INDEX_TITLE,
  FAITH_STORY_MIN,
  FAITH_STORY_TARGET,
  buildFaithBulletins,
  faithGratitudeSeason,
  faithHtml,
  faithPrompts,
  faithSeasonLinks,
  faithServiceIdea,
  faithTextBlocked,
  getFaithBulletins,
  isFaithStory,
  renderFaithRss,
  selectFaithStories,
  type FaithCandidate,
} from "../lib/faith";
import { GIFT_PATH, giftMailto, giftMessages, giftSeason, giftSignupUrl, giftSms } from "../lib/gift";
import {
  COACHES_INDEX_DESCRIPTION,
  COACHES_INDEX_PATH,
  COACHES_INDEX_TITLE,
  COACHES_LEVEL,
  COACHES_NOTE,
  COACHES_PACK_MAX,
  COACH_PROMPTS,
  FREE_CHALLENGES,
  buildCoachesPacks,
  coachesBlockReason,
  coachesPinErrors,
  freeChallenge,
  getCoachesPacks,
  huddleSummary,
  loadCoachesEditorConfig,
  parseCoachesEditorConfig,
  type CoachCandidate,
} from "../lib/coaches-pack";
import { denverDay, habitSurface, installPromptDue, markMilestone, nextStreak } from "../lib/habit";
import { assertHomeschoolPacks } from "../lib/homeschool";
import { assertWordSearches } from "../lib/word-search";
import {
  SERVICE_HOURS_DESCRIPTION,
  SERVICE_HOURS_PATH,
  SERVICE_HOURS_TITLE,
  TEEN_MOVES,
  TEEN_STORY_MAX,
  TEEN_STORY_MIN,
  TEENS_INDEX_DESCRIPTION,
  TEENS_INDEX_PATH,
  TEENS_INDEX_TITLE,
  buildTeenEditions,
  emptyTeenEditorConfig,
  getTeenEditions,
  parseTeenEditorConfig,
  teenBlockReason,
  teenIdentity,
  teenMoves,
  teenPrompts,
  type TeenCandidate,
} from "../lib/teens";
import { assertListenText } from "../lib/listen-text";
import {
  MAX_ANNOUNCEMENT_DAYS,
  MAX_SCRIPT_WORDS,
  MIN_SCRIPT_WORDS,
  announcementJsonLd,
  announcementSpan,
  buildAnnouncementScript,
  datesInSpan,
  featuredSchoolDate,
  isSuitableAnnouncementStory,
  isUnsuitableText,
  isWeekend,
  listAnnouncementDays,
  pickAnnouncementStories,
  previousSchoolDay,
  resolveAnnouncementDay,
  sentencesOf,
  type AnnouncementCandidate,
} from "../lib/morning-announcements";
import { classroomJsonLd } from "../lib/seo";
import { MAX_PRERENDERED_PAGES, pageCount, STATIC_STORY_CAP } from "../lib/paging";
import {
  MAX_PRERENDERED_WEEKS,
  MIN_WEEK_STORIES,
  SITE_LAUNCH,
  addDays,
  buildWeeks,
  completedWeeks,
  formatWeekRange,
  getPublishedWeeks,
  launchWeekStart,
  mountainDay,
  renderWeekRss,
  weekStart,
  type WeekSource,
} from "../lib/weeks";
import {
  FIRST_INDEX_MONTH,
  MAX_PRERENDERED_INDEXES,
  buildIndexes,
  formatPerMillion,
  getPublishedIndexes,
  helpUrlKey,
  isSupportKind,
  monthEnd,
  monthKey,
  renderIndexCsv,
  latestIndex,
  stateIndexLink,
  storiesPerMillion,
  type IndexStory,
} from "../lib/good-news-index";
import { renderIndexMap } from "../components/index-map";
import { POPULATION_US_TOTAL, populationOf, populationTotal } from "../lib/population";
import { absoluteUrl, faithJsonLd, giftJsonLd, listingJsonLd, storyJsonLd, storyModifiedIso, storyPublishedIso, webPageJsonLd } from "../lib/seo";
import { STATES } from "../lib/states";
import { buildOutlets, formatOutletCsv, getOutletForStory, getOutlets, outletNameKey, type OutletCredit } from "../lib/outlets";
import { monthDayFromIso, onThisDayPath, parseMonthDaySlug } from "../lib/calendar-day";
import { loadOnThisDay, storiesForMonthDay } from "../lib/on-this-day";
import { onThisDayFileSchema } from "../lib/on-this-day-schema";
import { storySchema } from "../lib/story-schema";
import { geocodeUsPlace } from "../lib/geocode";
import { goodNewsMap, inMapWindow } from "../lib/good-news-map";
import { GOOD_NEWS_MAP_PATH, MAP_WINDOW_DAYS } from "../lib/map-path";
import { stateContains } from "../lib/state-bounds";
import { MAP_VIEWBOX, mapShapeCodes, projectToState } from "../lib/us-map-geometry";
import { thanksBannerVisible, thanksBoard, thanksSeason } from "../lib/thanks";
import {
  CAREGIVER_ACTIVITY_NOTE,
  CAREGIVERS_DESCRIPTION,
  CAREGIVERS_EDITION_SIZE,
  CAREGIVERS_PATH,
  LIBRARIES_PATH,
  awkwardForCaregivers,
  buildCaregiverEditions,
  caregiverBlockReason,
  caregiverEditionPath,
  caregiverEditionText,
  caregiverHarmReason,
  caregiverPreferenceScore,
  editionsToPrerender,
  familyCaregiversMonthNote,
  getCaregiverBuild,
  largePrintEditionPath,
  loadCaregiverPins,
  parseCaregiverPins,
  type CaregiverCandidate,
} from "../lib/caregivers";
import {
  PRESS_EDITORIAL_LINKS,
  PRESS_PATH,
  PRESS_SAMPLE_LIMIT,
  getPressSamples,
  pressBoilerplate,
  pressFacts,
  pressJsonLd,
  pressLogos,
  pressSamples,
} from "../lib/press";
import { libraryBulletin, libraryTools, routePageExists } from "../lib/libraries";
import { qrMatrix } from "../lib/qr";
import { signatureAlt, signatureEmbedHtml, signatureSvg } from "../lib/signature-badge";
import {
  WORKPLACE_MAX_CHARS,
  WORKPLACE_MIN_CHARS,
  buildWorkplaceDigests,
  loadWorkplacePins,
  workplaceBlockReason,
} from "../lib/workplace";
import {
  ALEXA_ITEM_LIMIT,
  ALEXA_MAIN_TEXT_LIMIT,
  ALEXA_MAX_AGE_DAYS,
  BRIEFING_ALEXA_PATH,
  BRIEFING_PATH,
  BRIEFING_RSS_PATH,
  alexaBriefings,
  alexaFeedItems,
  briefingIntro,
  briefingSignoff,
  fitSpokenScript,
  indexableBriefings,
  latestBriefing,
  loadBriefings,
  renderAlexaFeed,
  renderBriefingRss,
  smartSpeakerNote,
  speakable,
} from "../lib/briefing";
import { compareStories, getPublishedStories, getStory, getTop5, loadAllStories, type Story } from "../lib/stories";
import {
  TOP5_CARD_HEADLINE_MAX,
  TOP5_CARD_PATH,
  buildTop5Card,
  fitCardHeadline,
  top5CardShareUrl,
  top5CardWhatsAppUrl,
} from "../lib/top5-card";
import {
  LARGE_PRINT_ABOUT_PATH,
  LARGE_PRINT_COUNT,
  LARGE_PRINT_INDEX_MIN,
  LARGE_PRINT_PATH,
  largePrintBlocked,
  largePrintEditionTitle,
  largePrintPlace,
  listLargePrintEditions,
  pickFeaturedLargePrint,
  selectLargePrintStories,
} from "../lib/large-print";
import {
  BEDTIME_GAP_DAYS,
  BEDTIME_GOODNIGHT,
  BEDTIME_PATH,
  bedtimeBlockReason,
  bedtimePages,
  bedtimeReadAloud,
  buildBedtimeSchedule,
  getBedtimeSchedule,
  indexableBedtimeNights,
  isBedtimeIndexable,
  loadBedtimeEditor,
  pillowQuestion,
  upcomingBedtime,
  type BedtimeCandidate,
} from "../lib/bedtime";
import { BREAK_EDITIONS } from "../data/break-editions";
import { BREAK_PINS } from "../data/break-pins";
import { buildBingoCard, parseCardSeed } from "../lib/bingo-card";
import {
  BINGO_PATH,
  BREAK_INDEX_PATH,
  activitiesForEdition,
  breakBlockReason,
  editionStatus,
  featuredBreakEdition,
  resolvedBingoActs,
  selectBreakStories,
} from "../lib/break-pack";
import { quizShareText, quizShareUrl } from "../lib/quiz-copy";
import {
  MAX_QUIZ_QUESTIONS,
  MIN_QUIZ_QUESTIONS,
  buildQuizzes,
  quizChoiceLabel,
  quizJsonLd,
  type QuizQuestion,
  type QuizSource,
} from "../lib/quiz";
import { stateName } from "../lib/states";
import { explainerSchema } from "../lib/explainer-schema";
import { explainerMatchesStory, explainerPaths, explainersForStory, getPublishedExplainers, storiesForExplainer } from "../lib/explainers";
import { GIVING_TUESDAY_PINS } from "../lib/giving-tuesday-pins";
import {
  buildGivingGuide,
  freeActionOf,
  GIVING_TUESDAY_BANNER_END,
  GIVING_TUESDAY_BANNER_START,
  isGivingTuesdaySeason,
  organizationName,
  type GivingStory,
} from "../lib/giving-tuesday";
import { compareStateStories, pickStateStories, type StateHubStory } from "../lib/state-story-hub";
import {
  buildVeteransDayHub,
  getVeteransDayHub,
  isVeteranStory,
  loadVeteransDayPins,
  parseVeteransDayPins,
  veteranStoryQuality,
  veteransDayInSeason,
  VETERANS_DAY_PATH,
} from "../lib/veterans-day";
import {
  activeHomepageBanner,
  emptyBannerFlags,
  GIVING_TUESDAY_BANNER_WINDOW,
  pickHomepageBanner,
  SOLSTICE_BANNER_WINDOW,
  solsticeBannerVisible,
  TABLE_TALK_BANNER_WINDOW as HOME_TABLE_TALK_WINDOW,
  THANKS_BANNER_WINDOW,
  WORLD_KINDNESS_BANNER,
} from "../lib/homepage-banner";
import {
  buildSolstice,
  formatSolsticeGapReport,
  getSolstice,
  isScotland,
  parseSolsticeEditorConfig,
  SOLSTICE_DESCRIPTION,
  SOLSTICE_PATH,
  SOLSTICE_SECTION_MIN,
  SOLSTICE_TITLE,
  SOLSTICE_YEAR,
  solsticeBlockReason,
  solsticeIntro,
  solsticeJsonLd,
  solsticeLightTheme,
  type SolsticeSource,
} from "../lib/solstice";
import {
  buildWorldKindnessHub,
  CLASSROOM_QUESTIONS as KINDNESS_CLASSROOM_QUESTIONS,
  getWorldKindnessDayHub,
  KINDNESS_ACTS,
  kindnessBlockReason,
  kindnessQuality,
  kindnessThemes,
  loadWorldKindnessEditorConfig,
  parseWorldKindnessEditorConfig,
  RELATED_HUBS,
  storyQualifies as kindnessStoryQualifies,
  WORLD_KINDNESS_CALENDAR_PATH,
  WORLD_KINDNESS_PATH,
  WORLD_KINDNESS_SHARE,
  worldKindnessDayInSeason,
  worldKindnessJsonLd,
} from "../lib/world-kindness-day";
import {
  ADVENT_ACTS,
  ADVENT_PATH,
  ADVENT_PRINT_PATH,
  ADVENT_SHARE,
  adventActTagsAreReal,
  adventBannerVisible,
  adventBlockReason,
  adventDayPath,
  adventIndexablePaths,
  adventNextPrompt,
  adventOgLines,
  adventToday,
  adventUnpinnedDays,
  buildAdventCalendar,
  doorStatus,
  getAdventCalendar,
  loadAdventConfig,
  parseAdventEditorConfig,
  type AdventCandidate,
} from "../lib/advent";
import {
  YEAR_IN_REVIEW_EDITIONS,
  YEAR_IN_REVIEW_INDEX_PATH,
  YEAR_IN_REVIEW_LIMITS,
  YEAR_IN_REVIEW_MONTH_MINIMUM,
  YEAR_IN_REVIEW_PREVIEW,
  YEAR_IN_REVIEW_SCORE,
  YEAR_IN_REVIEW_TIME_ZONE,
  buildYearInReview,
  emptyYearInReviewConfig,
  formatYearInReviewGapReport,
  getYearInReview,
  parseYearInReviewEditorConfig,
  storyQualifiesForYear,
  yearInReviewBlockReason,
  yearInReviewDailyPublishingNote,
  yearInReviewDescription,
  yearInReviewIndexable,
  yearInReviewIndexPublic,
  yearInReviewPath,
  yearInReviewJsonLd,
  yearInReviewPromo,
  yearInReviewRobots,
  type YearReviewStory,
} from "../lib/year-in-review";
import {
  buildNewYear,
  buildNewYearLive,
  formatNewYearGapReport,
  formatUtcOffset,
  getNewYear,
  hasPeopleMomentPhoto,
  NEW_YEAR_BANNER_WINDOW,
  NEW_YEAR_DESCRIPTION,
  NEW_YEAR_LIVE_NOTE,
  NEW_YEAR_PATH,
  NEW_YEAR_TITLE,
  NEW_YEAR_YEAR,
  newYearBannerVisible,
  newYearBlockReason,
  newYearInstant,
  newYearIntro,
  newYearJsonLd,
  parseNewYearEditorConfig,
  timeZoneOffsetMs,
  type NewYearSource,
} from "../lib/new-year";
import { editionLanguageAlternates, weekIndexLanguageAlternates } from "../lib/i18n";
import {
  getYearNumbersSheet,
  numberAppears,
  yearNumberErrors,
  yearNumbersPath,
  YEAR_NUMBERS_YEAR,
} from "../lib/year-numbers";
import {
  SPANISH_TRANSLATION_NOTE,
  formatSpanishWeekRange,
  loadSpanishEditions,
  renderSpanishRss,
  suggestSpanishStories,
} from "../lib/spanish-editions";
import { editionDay, worldSpotlight } from "../lib/world-pick";
import sitemap from "../app/sitemap";
import { readSmtpSettings, submissionMailbox } from "../lib/smtp";
import { AMBASSADOR_NOTE_LABEL, AMBASSADOR_SIGNUP_LABEL, cleanHttpUrl, escapeHtml, singleLine, storyTipBodies, storyTipSubject } from "../lib/tip-mail";
import {
  AMBASSADOR_CERTIFICATE_PATH,
  AMBASSADORS_PATH,
  parseAmbassadorReport,
  parseAmbassadorSignup,
  shoutoutsPath,
  stateCodeFromRegion,
} from "../lib/ambassador-tip";
import {
  currentAmbassadorMonth,
  indexableShoutoutMonths,
  readAmbassadorFile,
  shoutoutMonthsToPrerender,
} from "../lib/kindness-ambassadors";
import { BADGE_VARIANTS, badgeSvg } from "../lib/badges";
import { isNewsBreakBannerActive } from "../lib/news-break-banner";
import {
  heavyNewsReason,
  isHeavyNews,
  NEWS_BREAK_DESCRIPTION,
  NEWS_BREAK_TITLE,
  newsBreakHubs,
  newsBreakQuickRead,
  newsBreakTop,
  quickReadLine,
  type NewsBreakStory,
} from "../lib/news-break";
import { badgeEmbedHtml, embedDocumentForSlug, embedScriptSource, iframeSnippet, renderEmbedDocument, storyShareLines } from "../lib/partner-kit";
import { newsBreakJsonLd } from "../lib/seo";
import { alexaBriefing, newsBreakBanner, siteConfig, socialLinks } from "../site.config";
import { selectWebStoryStories } from "../lib/web-stories";
import { LLMS_FULL_BYTE_CAP, renderLlmsFullTxt, renderLlmsTxt } from "../lib/llms";
import { checkSubscribeRedirects } from "./check-subscribe-redirects";

const REQUIRED_SOURCES = [
  "https://www.ideastream.org/health/2026-10-06/mane-attraction-therapy-pony-brings-smiles-and-healing-to-local-hospitals",
  "https://www.wgbh.org/news/local/2026-10-06/endangered-turtles-get-a-boost-with-the-help-of-massachusetts-school-kids",
  "https://www.today.com/food/people/florida-restaurant-owner-gives-regular-customer-job-eviction-notice-rcna601903",
  "https://www.goodmorningamerica.com/news/story/boston-custodian-honored-donating-kidney-teachers-brother-137009160",
  "https://news.wsu.edu/news/2026/10/05/rescue-puppy-overcomes-heart-defect-finds-forever-home-with-wsu-veterinarian/",
];

function assertSchemaRejectsGarbage() {
  const result = storySchema.safeParse({ title: "too short" });
  if (result.success) {
    throw new Error("Schema accepted an incomplete story. Validation is not strict enough.");
  }
}

function minimalStory(extra: Record<string, unknown>) {
  return {
    title: "A verified good news headline",
    dek: "One or two sentences a reader can trust without guessing.",
    date: "2026-10-06",
    city: "Akron",
    category: "community",
    sourceName: "Ideastream",
    sourceUrl: "https://example.com/original-report",
    image: "/images/stories/example.webp",
    imageAlt: "A photo of the actual scene",
    imageCaption: "Illustrative photo of a town square.",
    imageCredit: "Photographer / Wikimedia Commons",
    imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Example.jpg",
    imageLicense: "CC BY 2.0",
    imageLicenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    howToHelp: [{ label: "A real place a reader can act", url: "https://example.org/help", kind: "donate" }],
    editorApproved: true,
    ...extra,
  };
}

function assertCountryRules() {
  const us = storySchema.safeParse(minimalStory({ state: "OH" }));
  if (!us.success || us.data.country !== "US" || us.data.state !== "OH") {
    throw new Error("A US story that omits country should default to US and keep its state.");
  }
  const missingState = storySchema.safeParse(minimalStory({}));
  if (missingState.success) throw new Error("A US story without a state should fail.");
  const japan = storySchema.safeParse(minimalStory({ country: "JP", city: "Osaka" }));
  if (!japan.success || japan.data.country !== "JP" || japan.data.state) {
    throw new Error("A Japan story should pass without a state.");
  }
  const japanState = storySchema.safeParse(minimalStory({ country: "JP", state: "CA", city: "Osaka" }));
  if (japanState.success) throw new Error("A non-US story with a state should fail.");
  const unknown = storySchema.safeParse(minimalStory({ country: "ZZ", city: "Nowhere" }));
  if (unknown.success) throw new Error("An unknown country code should fail.");
  const usPick = storySchema.safeParse(minimalStory({ state: "OH", worldPick: true }));
  if (usPick.success) throw new Error("A US story cannot be the world pick.");
  const japanPick = storySchema.safeParse(minimalStory({ country: "JP", city: "Osaka", worldPick: true }));
  if (!japanPick.success || japanPick.data.worldPick !== true) {
    throw new Error("A Japan story should be allowed as the world pick.");
  }
}

function assertWorldSpotlight() {
  const osaka = { slug: "osaka-kindness", date: "2026-10-18", country: "JP", worldPick: false };
  const lyon = { slug: "lyon-library", date: "2026-10-19", country: "FR", worldPick: false };
  const day = "2026-10-20";
  const first = worldSpotlight([osaka, lyon], day);
  const again = worldSpotlight([lyon, osaka], day);
  if (!first || first.slug !== again?.slug) {
    throw new Error("The world spotlight should stay on the same story for a date.");
  }
  const nextDay = worldSpotlight([osaka, lyon], "2026-10-21");
  if (!nextDay || nextDay.slug === first.slug) {
    throw new Error("The world spotlight should rotate across dates.");
  }
  const flagged = worldSpotlight([{ ...osaka, worldPick: true }, lyon], day);
  if (flagged?.slug !== osaka.slug) throw new Error("worldPick should win the spotlight.");
  if (worldSpotlight([{ ...osaka, country: "US" }], day)) {
    throw new Error("A US story should not be the world spotlight.");
  }
  if (worldSpotlight([], day)) throw new Error("No international story means no spotlight.");
}

function hubStory(partial: Partial<HubStory> & Pick<HubStory, "slug">): HubStory {
  return {
    date: "2026-10-01",
    city: "Denver",
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "animals",
    tags: [],
    ...partial,
  };
}

function assertHubs() {
  const alone = buildHubs([hubStory({ slug: "one" })]);
  const oneDenver = alone.cities.find((hub) => hub.path === "/state/colorado/city/denver");
  if (!oneDenver || oneDenver.count !== 1 || oneDenver.indexable) {
    throw new Error("A single city story should render a noindex city page.");
  }
  if (alone.stateCategories.length || alone.topics.length) {
    throw new Error("One story should not publish a state topic or tag hub.");
  }
  const thin = buildHubs([
    hubStory({ slug: "one" }),
    hubStory({ slug: "two", date: "2026-10-02" }),
  ]);
  const twoDenver = thin.cities.find((hub) => hub.path === "/state/colorado/city/denver");
  if (!twoDenver || twoDenver.count !== 2 || !twoDenver.indexable) {
    throw new Error("Two stories in one city should be an indexable city hub.");
  }
  if (thin.stateCategories.length || thin.topics.length) {
    throw new Error("Two stories should not publish a state topic or tag hub.");
  }
  const mixed = buildHubs([
    hubStory({ slug: "a", city: "DENVER" }),
    hubStory({ slug: "b", city: "denver", date: "2026-10-02" }),
    hubStory({ slug: "c", city: "St. Louis", state: "MO", date: "2026-10-03" }),
    hubStory({ slug: "d", city: "Saint Louis", state: "MO", date: "2026-10-04" }),
    hubStory({ slug: "e", city: "Ft. Worth", state: "TX", date: "2026-10-05" }),
    hubStory({ slug: "f", city: "Fort Worth", state: "TX", date: "2026-10-06" }),
    hubStory({ slug: "g", city: "Springfield", state: "IL", date: "2026-10-07" }),
    hubStory({ slug: "h", city: "Springfield", state: "MO", date: "2026-10-08" }),
  ]);
  const cased = mixed.cities.find((hub) => hub.path === "/state/colorado/city/denver");
  if (!cased || cased.count !== 2 || !cased.heading.startsWith("Good news from Denver,")) {
    throw new Error(`Denver case variants should share one page titled Denver. Got ${cased?.heading}`);
  }
  const louis = mixed.cities.find((hub) => hub.path === "/state/missouri/city/saint-louis");
  if (!louis || louis.count !== 2 || !louis.indexable) {
    throw new Error("St. Louis and Saint Louis should share one indexable hub.");
  }
  const worth = mixed.cities.find((hub) => hub.path === "/state/texas/city/fort-worth");
  if (!worth || worth.count !== 2) throw new Error("Fort Worth and Ft. Worth should share one hub.");
  const springs = mixed.cities.filter((hub) => hub.path.endsWith("/springfield"));
  if (springs.length !== 2 || springs.some((hub) => hub.indexable || hub.count !== 1)) {
    throw new Error("Springfield in different states should stay separate noindex pages.");
  }
  const ready = buildHubs([
    hubStory({ slug: "one", tags: ["school-lunch"] }),
    hubStory({ slug: "two", date: "2026-10-02", tags: ["school-lunch"] }),
    hubStory({ slug: "three", date: "2026-10-03", city: "Boulder", tags: ["school-lunch"] }),
    hubStory({ slug: "four", date: "2026-10-04" }),
  ]);
  const animals = ready.stateCategories.find((hub) => hub.path === "/state/colorado/animals");
  const denver = ready.cities.find((hub) => hub.path === "/state/colorado/city/denver");
  const boulder = ready.cities.find((hub) => hub.path === "/state/colorado/city/boulder");
  const topic = ready.topics.find((hub) => hub.path === "/topic/school-lunch");
  if (!animals || animals.count < MIN_HUB_STORIES || !animals.indexable) {
    throw new Error("Colorado animals should be a hub once three stories exist.");
  }
  if (!denver || denver.count !== 3 || !denver.indexable) throw new Error("Denver should be an indexable city hub.");
  if (!denver.description.includes("3 verified stories") || !denver.description.includes("October 1, 2026") || !denver.description.includes("October 4, 2026") || !denver.description.includes("Animals")) {
    throw new Error(`Denver intro should count stories, dates, and categories. Got: ${denver.description}`);
  }
  if (!boulder || boulder.count !== 1 || boulder.indexable) {
    throw new Error("A single Boulder story should be a noindex city page.");
  }
  if (!topic || !topic.indexable) throw new Error("A shared tag should become a topic page at three stories.");
  const badTag = storySchema.safeParse(minimalStory({ state: "OH", tags: ["School Lunch"] }));
  if (badTag.success) throw new Error("Tags have to be kebab-case.");
  const unknownTag = storySchema.safeParse(minimalStory({ state: "OH", tags: ["not-a-real-topic"] }));
  if (unknownTag.success) throw new Error("Tags outside the vocabulary should fail.");
  const duplicate = storySchema.safeParse(minimalStory({ state: "OH", tags: ["dogs", "dogs"] }));
  if (duplicate.success) throw new Error("Duplicate tags should fail.");
  const known = storySchema.safeParse(minimalStory({ state: "OH", tags: ["dogs", "animal-rescue"] }));
  if (!known.success) throw new Error("Tags from the vocabulary should pass.");
  const index = getHubIndex();
  for (const hub of [...index.stateCategories, ...index.topics]) {
    if (hub.count < MIN_HUB_STORIES || !hub.indexable) {
      throw new Error(`${hub.path} should stay indexable only at ${MIN_HUB_STORIES} stories.`);
    }
  }
  let indexableCities = 0;
  let quietCities = 0;
  for (const hub of index.cities) {
    if (hub.count < 1) throw new Error(`${hub.path} has no stories.`);
    if (hub.indexable !== hub.count >= MIN_CITY_INDEX_STORIES) {
      throw new Error(`${hub.path} indexable flag does not match its story count.`);
    }
    if (!hub.description.includes(String(hub.count))) {
      throw new Error(`${hub.path} intro should include the story count.`);
    }
    if (hub.indexable) indexableCities += 1;
    else quietCities += 1;
  }
  for (const hub of indexableHubs(index)) {
    if (hub.kind === "city" && hub.count < MIN_CITY_INDEX_STORIES) {
      throw new Error(`${hub.path} would be in the sitemap with too few stories.`);
    }
    if (hub.kind !== "city" && hub.count < MIN_HUB_STORIES) {
      throw new Error(`${hub.path} would be in the sitemap with too few stories.`);
    }
  }
  const listedCities = new Set(indexableHubs(index).filter((hub) => hub.kind === "city").map((hub) => hub.path));
  for (const hub of index.cities) {
    if (!hub.indexable && listedCities.has(hub.path)) {
      throw new Error(`${hub.path} is noindex and should stay out of the sitemap.`);
    }
  }
  assertCitySlugsStayPut(getPublishedStories());
  console.log(`Hubs: ${index.stateCategories.length} state topics, ${index.cities.length} cities (${indexableCities} indexable, ${quietCities} noindex), ${index.topics.length} topics.`);
  console.log(formatCityReport(index.cities));
}

/** Pages already indexable under the old slug stay put. Abbreviation merges are the only allowed slug change. */
function assertCitySlugsStayPut(stories: { city: string; country: string; state?: string }[]) {
  const legacyCounts = new Map<string, number>();
  for (const story of stories) {
    if (story.country !== "US" || !story.state) continue;
    const state = getStateByCode(story.state);
    const legacy = slugify(story.city);
    if (!state || !legacy) continue;
    const path = `/state/${state.slug}/city/${legacy}`;
    legacyCounts.set(path, (legacyCounts.get(path) ?? 0) + 1);
  }
  const index = getHubIndex();
  for (const story of stories) {
    const legacy = slugify(story.city);
    const next = citySlug(story.city);
    if (!legacy || legacy === next) continue;
    const abbreviation = /(?:^|-)(st|ft|mt)(?:-|$)/.test(legacy);
    if (!abbreviation) {
      throw new Error(`${story.city} slug changed from ${legacy} to ${next} without an abbreviation.`);
    }
  }
  for (const [path, count] of legacyCounts) {
    if (count < MIN_HUB_STORIES) continue;
    if (!index.byPath.has(path)) {
      throw new Error(`${path} has ${count} stories under its original slug and should keep that URL.`);
    }
  }
}

function assertKidClassrooms() {
  const summary = "A short classroom summary a teacher can read aloud to the class.";
  const questions = [
    "What did the people in this story do?",
    "How could a class try something kind this week?",
  ];
  const plain = storySchema.safeParse(minimalStory({ state: "OH" }));
  if (!plain.success || plain.data.kidFriendly !== false || plain.data.kidSummary || plain.data.kidQuestions) {
    throw new Error("Classroom fields should stay optional.");
  }
  const flagged = storySchema.safeParse(minimalStory({ state: "OH", kidFriendly: true }));
  if (flagged.success) throw new Error("kidFriendly needs a summary and discussion questions.");
  const one = storySchema.safeParse(
    minimalStory({ state: "OH", kidFriendly: true, kidSummary: summary, kidQuestions: [questions[0]] }),
  );
  if (one.success) throw new Error("One discussion question is not enough.");
  const four = storySchema.safeParse(
    minimalStory({
      state: "OH",
      kidFriendly: true,
      kidSummary: summary,
      kidQuestions: [...questions, "What else did you notice?", "Who would you thank?"],
    }),
  );
  if (four.success) throw new Error("Four discussion questions is too many.");
  const ready = storySchema.safeParse(minimalStory({ state: "OH", kidFriendly: true, kidSummary: summary, kidQuestions: questions }));
  if (!ready.success || ready.data.kidQuestions?.length !== 2) {
    throw new Error("Two questions and a summary should pass.");
  }
  const third = storySchema.safeParse(
    minimalStory({
      state: "OH",
      kidFriendly: true,
      kidSummary: summary,
      kidQuestions: [...questions, "Who would you thank?"],
    }),
  );
  if (!third.success) throw new Error("Three discussion questions should pass.");
  const orphan = storySchema.safeParse(minimalStory({ state: "OH", kidSummary: summary }));
  if (orphan.success) throw new Error("A kid summary without kidFriendly should fail.");
  const questionsOnly = storySchema.safeParse(minimalStory({ state: "OH", kidQuestions: questions }));
  if (questionsOnly.success) throw new Error("Discussion questions without kidFriendly should fail.");
  const wordOnly = storySchema.safeParse(
    minimalStory({ state: "OH", kidFriendly: true, kidSummary: summary, kidQuestions: questions, kidWord: "nest" }),
  );
  if (wordOnly.success) throw new Error("A vocabulary word needs a definition.");
  const defined = storySchema.safeParse(
    minimalStory({
      state: "OH",
      kidFriendly: true,
      kidSummary: summary,
      kidQuestions: questions,
      kidWord: "nest",
      kidDefinition: "A home a bird builds.",
    }),
  );
  if (!defined.success || defined.data.kidWord !== "nest" || defined.data.kidDefinition !== "A home a bird builds.") {
    throw new Error("A word and a definition should pass.");
  }
  const orphanWord = storySchema.safeParse(
    minimalStory({ state: "OH", kidWord: "nest", kidDefinition: "A home a bird builds." }),
  );
  if (orphanWord.success) throw new Error("A vocabulary word without kidFriendly should fail.");

  const day = "2026-10-20";
  const alpha = { slug: "alpha-story", date: "2026-10-18", kidFriendly: true };
  const bravo = { slug: "bravo-story", date: "2026-10-19", kidFriendly: true };
  const first = storyOfTheDay([alpha, bravo], day);
  const again = storyOfTheDay([bravo, alpha], day);
  if (!first || first.slug !== again?.slug) {
    throw new Error("The classroom story should stay on the same story for a date.");
  }
  const next = storyOfTheDay([alpha, bravo], "2026-10-21");
  if (!next || next.slug === first.slug) throw new Error("The classroom story should rotate across dates.");
  const today = storyOfTheDay([alpha, { slug: "today-tale", date: day, kidFriendly: true }], day);
  if (today?.slug !== "today-tale") throw new Error("A classroom story dated today should be the story of the day.");
  if (storyOfTheDay([{ ...alpha, kidFriendly: false }], day)) {
    throw new Error("A story that is not kid-friendly should not print.");
  }
  if (storyOfTheDay([{ ...alpha, draft: true }], day)) throw new Error("A draft should not be the classroom story.");
  if (storyOfTheDay([], day)) throw new Error("No classroom story means no story of the day.");

  if (parseEmailInterest("teachers") !== "teachers") throw new Error("The teacher list tag should be accepted.");
  if (parseEmailInterest("membership") !== "membership") throw new Error("Membership should stay its own tag.");
  if (parseEmailInterest("nope") !== "daily" || parseEmailInterest("classroom-weekly") !== "daily") {
    throw new Error("Unknown email interest should stay on the daily list.");
  }
  if (buttondownTags("teachers").join(" ") !== "teachers classroom-weekly") {
    throw new Error("The teacher form should keep the teachers tag and add classroom-weekly.");
  }
  if (buttondownTags("daily").join(" ") !== "daily" || buttondownTags("membership").join(" ") !== "membership") {
    throw new Error("Daily and membership should stay a single tag.");
  }

  const places = kidPlaces();
  for (const place of places) {
    if (place.count < 1) throw new Error(`${place.path} has no classroom stories.`);
    if (place.kind === "country" && place.code === "US") throw new Error("US classroom stories belong on state pages.");
    if (place.kind === "state" && !place.path.startsWith("/kids/state/")) {
      throw new Error(`${place.path} should live under /kids/state.`);
    }
    if (place.kind === "country" && !place.path.startsWith("/kids/country/")) {
      throw new Error(`${place.path} should live under /kids/country.`);
    }
  }
  console.log(`Kid-friendly stories: ${getKidStories().length}. Places: ${places.length}.`);
}

function announcementFixture(overrides: Partial<AnnouncementCandidate> = {}): AnnouncementCandidate {
  const summary =
    "Neighbors in Dayton planted shade trees in a city park. Students came by after school to water the new trees. The class can visit the park and see what grew.";
  return {
    slug: "alpha-story",
    title: "Neighbors planted shade trees in a Dayton park",
    dek: "Neighbors spent a morning planting trees in a city park and invited students to water them.",
    date: "2026-10-21",
    city: "Dayton",
    country: "US",
    state: "OH",
    category: "community",
    sourceName: "Dayton Daily News",
    sourceUrl: "https://example.com/alpha",
    kidFriendly: true,
    kidSummary: summary,
    ...overrides,
  };
}

function longClassroomSummary(label: string): string {
  return [1, 2, 3, 4, 5, 6]
    .map(
      (n) =>
        `${label} sentence ${n} tells a plain fact about neighbors animals or students helping in a careful way.`,
    )
    .join(" ");
}

function assertMorningAnnouncements() {
  if (isUnsuitableText("His phone died before help arrived.")) {
    throw new Error("A dead phone should not block a morning announcement.");
  }
  if (!isUnsuitableText("A hiker died before help arrived.")) {
    throw new Error("A death should not be read over a school PA.");
  }
  if (!isUnsuitableText("Students learned how to stop the bleeding.")) {
    throw new Error("Injury details should stay out of the morning script.");
  }
  if (!isUnsuitableText("The governor signed a bill after the election.")) {
    throw new Error("Politics should stay out of the morning script.");
  }
  if (isUnsuitableText("Children tossed seed bombs into the garden.")) {
    throw new Error("A seed bomb is a garden activity, not a weapon.");
  }
  const split = sentencesOf("Students met at St. Louis. They planted a tree. The list. The next sentence stays apart.");
  if (split.length !== 4 || !split[0].includes("St. Louis") || split[2] !== "The list.") {
    throw new Error(`Sentence splits should keep St. Louis together. Got: ${split.join(" | ")}`);
  }

  const injury = announcementFixture({
    slug: "injury-story",
    dek: "Friends built a controller after a spinal cord injury.",
    kidSummary: "A student with a back injury got a new game controller from a college class.",
  });
  if (isSuitableAnnouncementStory(injury)) throw new Error("An injury story should not be suitable.");
  const plain = announcementFixture();
  if (!isSuitableAnnouncementStory(plain)) throw new Error("A kid-friendly park story should be suitable.");
  const adult = announcementFixture({ kidFriendly: false });
  if (isSuitableAnnouncementStory(adult)) throw new Error("A story that is not kid-friendly should be skipped.");
  const draft = announcementFixture({ draft: true });
  if (isSuitableAnnouncementStory(draft)) throw new Error("A draft should not be announced.");

  const wednesday = "2026-10-21";
  const animals = [1, 2, 3].map((n) =>
    announcementFixture({
      slug: `animal-${n}`,
      category: "animals",
      featured: n === 1,
      kidSummary: longClassroomSummary(`Animal ${n}`),
      sourceName: `Animal News ${n}`,
    }),
  );
  const science = announcementFixture({
    slug: "science-one",
    category: "science",
    city: "Boulder",
    state: "CO",
    kidSummary: longClassroomSummary("Science"),
    sourceName: "Science Desk",
  });
  const picked = pickAnnouncementStories([adult, injury, draft, ...animals, science]);
  if (picked.length !== 3) throw new Error("A morning script should use three stories.");
  if (!picked.some((story) => story.slug === "science-one")) {
    throw new Error("The script should spread stories across categories.");
  }
  if (picked.some((story) => story.slug === "injury-story" || story.slug === adult.slug || story.draft)) {
    throw new Error("Unsuitable stories should not be picked.");
  }
  const again = pickAnnouncementStories([science, ...animals].reverse());
  if (again.map((story) => story.slug).join() !== picked.map((story) => story.slug).join()) {
    throw new Error("The same date should keep the same three stories.");
  }

  const readyStories = picked.filter(isSuitableAnnouncementStory);
  const script = buildAnnouncementScript(wednesday, readyStories);
  if (script.wordCount < MIN_SCRIPT_WORDS || script.wordCount > MAX_SCRIPT_WORDS) {
    throw new Error(`Sample script is ${script.wordCount} words. Keep it between ${MIN_SCRIPT_WORDS} and ${MAX_SCRIPT_WORDS}.`);
  }
  if (!script.plainText.includes("Kindness thought for the day")) {
    throw new Error("The script needs a kindness thought.");
  }
  if (!script.plainText.endsWith(`That's today's good news from ${siteConfig.name}.`)) {
    throw new Error("The sign-off should close the script.");
  }
  if (script.plainText.includes(siteConfig.owner.name) || script.plainText.includes(siteConfig.editor.name)) {
    throw new Error("The spoken script should not name the publisher or the editorial team.");
  }
  if (script.readSeconds < 60 || script.readSeconds > 90) {
    throw new Error(`Sample script reads as ${script.readSeconds} seconds. Aim for about a minute.`);
  }
  for (const story of script.stories) {
    if (!script.plainText.includes(story.line) || !story.line.includes(story.sourceName)) {
      throw new Error("Each story line should credit the original outlet.");
    }
  }
  const linked = announcementJsonLd(script);
  const resource = (linked["@graph"] as { [key: string]: unknown }[])[0];
  const publisher = resource.publisher as { name?: string };
  if (resource["@type"] !== "LearningResource" || publisher.name !== siteConfig.owner.name) {
    throw new Error("The script schema should be a LearningResource published by the owner organization.");
  }

  if (featuredSchoolDate("2026-10-21") !== "2026-10-21") throw new Error("A Wednesday should stay a school day.");
  if (previousSchoolDay("2026-10-24") !== "2026-10-23" || previousSchoolDay("2026-10-25") !== "2026-10-23") {
    throw new Error("A weekend should fall back to the previous Friday.");
  }
  if (featuredSchoolDate("2026-10-24") !== "2026-10-23") throw new Error("Saturday's featured script should be Friday.");
  if (mountainDay(new Date("2026-10-29T05:30:00.000Z")) !== "2026-10-28") {
    throw new Error("Today's announcement date should follow Mountain Time.");
  }
  const weekend = resolveAnnouncementDay("2026-10-24", [announcementFixture({ date: "2026-10-23" })]);
  if (!weekend || weekend.kind !== "weekend" || !weekend.redirectTo.endsWith("/2026-10-23")) {
    throw new Error("A Saturday URL should redirect to Friday.");
  }
  const thin = resolveAnnouncementDay(wednesday, [announcementFixture()]);
  if (!thin || thin.kind !== "thin" || thin.suitableCount !== 1) {
    throw new Error("Fewer than three suitable stories should not be a full script.");
  }

  const published = getPublishedStories();
  const today = mountainDay();
  const span = announcementSpan(published, today);
  if (!span) throw new Error("The archive should have an announcement span.");
  const spanned = datesInSpan(span);
  if (spanned.length > MAX_ANNOUNCEMENT_DAYS) {
    throw new Error(`${spanned.length} announcement days exceed the prerender cap of ${MAX_ANNOUNCEMENT_DAYS}.`);
  }
  const days = listAnnouncementDays(published, today);
  if (days.length !== spanned.length) throw new Error("Every day in the span should resolve.");
  let ready = 0;
  const used = new Set<string>();
  for (const day of days) {
    if (day.kind === "weekend") {
      if (!isWeekend(day.date) || isWeekend(day.redirectTo.slice(-10))) {
        throw new Error(`${day.date} should redirect to a school day.`);
      }
      continue;
    }
    if (isWeekend(day.date)) throw new Error(`${day.date} is a weekend and should not be a script.`);
    if (day.kind === "thin") {
      if (day.suitableCount >= 3) throw new Error(`${day.date} has enough stories to be a script.`);
      continue;
    }
    ready += 1;
    if (!day.script.indexable) throw new Error(`${day.date} script should be indexable.`);
    if (day.script.stories.length !== 3) throw new Error(`${day.date} should announce three stories.`);
    if (day.script.wordCount < MIN_SCRIPT_WORDS || day.script.wordCount > MAX_SCRIPT_WORDS) {
      throw new Error(`${day.date} script is ${day.script.wordCount} words.`);
    }
    if (day.script.readSeconds < 60 || day.script.readSeconds > 90) {
      throw new Error(`${day.date} reads as ${day.script.readSeconds} seconds.`);
    }
    if (!day.script.plainText.includes("Kindness thought for the day")) throw new Error(`${day.date} is missing a kindness thought.`);
    if (!day.script.plainText.endsWith(`That's today's good news from ${siteConfig.name}.`)) {
      throw new Error(`${day.date} is missing the sign-off.`);
    }
    if (day.script.plainText.includes(siteConfig.owner.name) || day.script.plainText.includes(siteConfig.editor.name)) {
      throw new Error(`${day.date} script names the publisher.`);
    }
    for (const story of day.script.stories) {
      if (used.has(`${day.date}:${story.slug}`)) throw new Error(`${story.slug} was repeated on ${day.date}.`);
      used.add(`${day.date}:${story.slug}`);
      const source = published.find((item) => item.slug === story.slug);
      if (!source || !isSuitableAnnouncementStory(source)) {
        throw new Error(`${story.slug} on ${day.date} is not a suitable classroom story.`);
      }
      if (source.date !== day.date) throw new Error(`${story.slug} is not from ${day.date}.`);
    }
  }
  if (ready < 10) throw new Error(`Only ${ready} school days have a full script. The archive should backfill more.`);
  const blocked = [
    "iowa-city-switch-controller",
    "wheat-ridge-lutheran-careers",
    "sheeps-bridge-hiker-rescue",
    "cincinnati-gelato-kitten",
    "ofunato-shrine-boat",
    "asheville-swannanoa",
  ];
  for (const slug of blocked) {
    if ([...used].some((key) => key.endsWith(`:${slug}`))) {
      throw new Error(`${slug} should not be read in a morning announcement.`);
    }
  }
  console.log(`Morning announcements: ${ready} school-day scripts, ${days.length - ready} other days.`);
}

function assertPrerenderCoversArchive(storyCount: number) {
  if (STATIC_STORY_CAP < 10_000) {
    throw new Error(`STATIC_STORY_CAP is ${STATIC_STORY_CAP}. Keep it at or above 10000 so a 10k archive stays static.`);
  }
  if (storyCount > STATIC_STORY_CAP) {
    throw new Error(
      `${storyCount} stories exceed the prerender cap of ${STATIC_STORY_CAP}. Raise STATIC_STORY_CAP. Do not switch the overflow to on-demand rendering; each crawler would invoke a function after every deploy.`,
    );
  }
  const pages = pageCount(storyCount);
  if (pages > MAX_PRERENDERED_PAGES) {
    throw new Error(`The archive is ${pages} listing pages and the cap is ${MAX_PRERENDERED_PAGES}. Raise MAX_PRERENDERED_PAGES.`);
  }
  const index = getHubIndex();
  const hubCount = index.stateCategories.length + index.cities.length + index.topics.length;
  if (hubCount > MAX_PRERENDERED_HUBS) {
    throw new Error(`${hubCount} hub pages exceed the prerender cap of ${MAX_PRERENDERED_HUBS}. Raise MAX_PRERENDERED_HUBS.`);
  }
  if (MAX_PRERENDERED_WEEKS < 2_000) {
    throw new Error(`MAX_PRERENDERED_WEEKS is ${MAX_PRERENDERED_WEEKS}. Keep it at or above 2000 so decades of weekly pages stay static.`);
  }
  const weekCount = getPublishedWeeks().length;
  if (weekCount > MAX_PRERENDERED_WEEKS) {
    throw new Error(
      `${weekCount} week pages exceed the prerender cap of ${MAX_PRERENDERED_WEEKS}. Raise MAX_PRERENDERED_WEEKS. Do not switch the overflow to on-demand rendering; each crawler would invoke a function after every deploy.`,
    );
  }
  console.log(`Prerender: ${storyCount} stories, ${pages} archive pages, ${hubCount} hubs, ${weekCount} weeks. Caps ${STATIC_STORY_CAP} / ${MAX_PRERENDERED_PAGES} / ${MAX_PRERENDERED_HUBS} / ${MAX_PRERENDERED_WEEKS}.`);
}

function sampleWeekStory(partial: Partial<WeekSource> & Pick<WeekSource, "slug" | "date">): WeekSource {
  return {
    title: `A verified good news story ${partial.slug}`,
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "community",
    image: `/images/stories/${partial.slug}.webp`,
    imageAlt: "A photo from the week",
    ...partial,
  };
}

function assertWeeks() {
  if (launchWeekStart() !== "2026-10-05") throw new Error("Launch week should start Monday, October 5, 2026.");
  if (weekStart("2026-10-07") !== "2026-10-05") throw new Error("October 7 belongs to the October 5 week.");
  if (weekStart("2026-10-11") !== "2026-10-05") throw new Error("Sunday October 11 belongs to the October 5 week.");
  if (weekStart("2026-10-12") !== "2026-10-12") throw new Error("October 12 is a Monday.");
  if (weekStart("2026-10-25") !== "2026-10-19") throw new Error("October 25 belongs to the October 19 week.");
  if (formatWeekRange("2026-10-19", "2026-10-25") !== "Oct 19 to 25, 2026") {
    throw new Error("A week inside one month should read like Oct 19 to 25, 2026.");
  }
  if (formatWeekRange("2026-10-26", "2026-11-01") !== "Oct 26 to Nov 1, 2026") {
    throw new Error("A week across months should name both months.");
  }
  if (formatWeekRange("2026-12-28", "2027-01-03") !== "Dec 28, 2026 to Jan 3, 2027") {
    throw new Error("A week across years should name both years.");
  }
  const beforeMidnight = mountainDay(new Date("2026-10-20T05:30:00.000Z"));
  const afterMidnight = mountainDay(new Date("2026-10-20T07:00:00.000Z"));
  if (beforeMidnight !== "2026-10-19" || afterMidnight !== "2026-10-20") {
    throw new Error("The open week should follow Mountain Time, not UTC midnight.");
  }

  const thin = buildWeeks(
    Array.from({ length: 9 }, (_, index) => sampleWeekStory({ slug: `thin-${index}`, date: addDays("2026-10-05", index % 7) })),
    "2026-10-20",
  );
  if (thin.length) throw new Error("Nine stories should not publish a week page.");

  const beforeLaunch = buildWeeks(
    Array.from({ length: 12 }, (_, index) => sampleWeekStory({ slug: `early-${index}`, date: addDays("2026-09-28", index % 7) })),
    "2026-10-20",
  );
  if (beforeLaunch.length) throw new Error("A week that ended before launch should not be a roundup.");

  const future = buildWeeks(
    Array.from({ length: 10 }, (_, index) => sampleWeekStory({ slug: `future-${index}`, date: addDays("2026-10-26", index % 7) })),
    "2026-10-20",
  );
  if (future.length) throw new Error("A week that has not started should wait.");

  const marked = [
    sampleWeekStory({ slug: "featured-one", date: "2026-10-07", featured: true, top5: 4 }),
    sampleWeekStory({ slug: "rank-one", date: "2026-10-06", top5: 1 }),
    sampleWeekStory({ slug: "rank-two", date: "2026-10-08", top5: 2 }),
    sampleWeekStory({ slug: "world-one", date: "2026-10-09", worldPick: true, country: "JP", state: undefined, cheers: 1 }),
    sampleWeekStory({ slug: "cheered-high", date: "2026-10-05", cheers: 100, alsoStates: ["WY"] }),
    sampleWeekStory({ slug: "cheered-mid", date: "2026-10-10", cheers: 40 }),
    ...Array.from({ length: 6 }, (_, index) => sampleWeekStory({ slug: `plain-${index}`, date: addDays("2026-10-05", index % 7) })),
  ];
  const finished = buildWeeks(marked, "2026-10-20");
  if (finished.length !== 1 || finished[0].path !== "/week/2026-10-05" || finished[0].inProgress) {
    throw new Error("The October 5 week should be a finished roundup on October 20.");
  }
  const standouts = finished[0].standouts.map((story) => story.slug);
  if (standouts.join(",") !== "featured-one,rank-one,rank-two,world-one,cheered-high") {
    throw new Error(`Standouts should be homepage marks, then cheers. Got ${standouts.join(",")}.`);
  }
  if (!finished[0].standoutNote.includes("story of the day") || !finished[0].standoutNote.includes("Today's Top 5") || !finished[0].standoutNote.includes("world pick") || !finished[0].standoutNote.includes("cheered")) {
    throw new Error("The standout note should explain the marks that were used.");
  }
  if (!finished[0].intro.includes("12 verified stories") || !finished[0].intro.includes("2 states") || !finished[0].intro.includes("1 country (Japan)")) {
    throw new Error(`The intro should count stories, states, and countries. Got: ${finished[0].intro}`);
  }
  const sameDay = buildWeeks(
    [
      sampleWeekStory({ slug: "only-rank", date: "2026-10-12", top5: 1 }),
      ...Array.from({ length: 9 }, (_, index) => sampleWeekStory({ slug: `rest-${index}`, date: "2026-10-12" })),
    ],
    "2026-10-20",
  );
  if (!sameDay[0]?.standoutNote.includes("newest stories still in the week")) {
    throw new Error("Stories that fill an open standout spot should be described as the newest in the week.");
  }
  const withCapital = buildWeeks(
    [
      ...Array.from({ length: 9 }, (_, index) => sampleWeekStory({ slug: `dc-state-${index}`, date: "2026-10-12", state: "CO" })),
      sampleWeekStory({ slug: "dc-story", date: "2026-10-12", state: "DC" }),
    ],
    "2026-10-20",
  );
  if (!withCapital[0]?.intro.includes("1 state and Washington, D.C.")) {
    throw new Error(`Washington, D.C. should not be counted as a state. Got: ${withCapital[0]?.intro}`);
  }
  if (finished[0].image !== finished[0].standouts[0].image) throw new Error("The share image should be the first standout photo.");
  if (!finished[0].states.some((state) => state.slug === "wyoming")) throw new Error("alsoStates should count toward the state list.");
  if (finished[0].world.length !== 1) throw new Error("The Japan story should be in Around the World.");

  const openStories = Array.from({ length: 10 }, (_, index) =>
    sampleWeekStory({ slug: `open-${index}`, date: addDays("2026-10-19", index % 7), cheers: index === 0 ? 0 : 0 }),
  );
  const open = buildWeeks(openStories, "2026-10-20");
  if (open.length !== 1 || !open[0].inProgress || open[0].path !== "/week/2026-10-19") {
    throw new Error("The current Mountain Time week should stay open and say so far.");
  }
  if (!open[0].title.startsWith("This Week in Good News, So Far:")) throw new Error("The open week title should say so far.");
  if (!open[0].heading.includes("so far")) throw new Error("The open week heading should say so far.");
  if (open[0].rangeLabel !== "Oct 19 to 25, 2026") throw new Error("The open week range should be Oct 19 to 25, 2026.");
  const feed = renderWeekRss([...completedWeeks(finished), ...open]);
  if (!feed.includes("/week/2026-10-05") || feed.includes("/week/2026-10-19")) {
    throw new Error("The week feed should include finished weeks and leave the open week out.");
  }

  const today = mountainDay();
  const currentStart = weekStart(today);
  const weeks = getPublishedWeeks();
  const published = new Set(weeks.map((week) => week.start));
  const counts = new Map<string, number>();
  for (const story of loadAllStories()) {
    if (story.draft || story.date < launchWeekStart()) continue;
    const start = weekStart(story.date);
    if (start > currentStart) continue;
    counts.set(start, (counts.get(start) ?? 0) + 1);
  }
  for (const [start, count] of counts) {
    if (count >= MIN_WEEK_STORIES && !published.has(start)) {
      throw new Error(`${start} has ${count} stories and should be a week page.`);
    }
    if (count < MIN_WEEK_STORIES && published.has(start)) {
      throw new Error(`${start} has only ${count} stories and should not be a week page.`);
    }
  }
  for (const week of weeks) {
    if (week.stories.length < MIN_WEEK_STORIES) throw new Error(`${week.path} is thinner than ${MIN_WEEK_STORIES} stories.`);
    if (week.start < launchWeekStart()) throw new Error(`${week.path} starts before launch week.`);
    if (week.start !== weekStart(week.start) || week.end !== addDays(week.start, 6)) {
      throw new Error(`${week.path} is not a Monday-to-Sunday week.`);
    }
    if (week.inProgress !== (week.start === currentStart)) throw new Error(`${week.path} has the wrong so-far flag.`);
    if (!week.standouts.length || week.image !== week.standouts[0].image) throw new Error(`${week.path} is missing a standout photo.`);
    if (!week.intro.includes(String(week.stories.length))) throw new Error(`${week.path} intro should include the story count.`);
    const grouped = week.categories.reduce((sum, category) => sum + category.stories.length, 0);
    if (grouped !== week.stories.length) throw new Error(`${week.path} should group every story by category.`);
  }
  const paths = weeks.map((week) => week.path).join(", ");
  console.log(`Weeks: ${weeks.length} roundups since ${launchWeekStart()} (${SITE_LAUNCH} launch). ${paths || "none yet"}.`);
}

function assertEnrichmentMerge(stories: ReturnType<typeof loadAllStories>) {
  const summary = "A classroom summary that is long enough for the schema when it is copied onto a story file.";
  const questions = ["What did the people in this story do?", "How could a class try something kind this week?"];
  const extra = {
    tags: ["cats", "animal-rescue"] as string[],
    kidFriendly: true as const,
    kidSummary: summary,
    kidQuestions: questions,
  };
  const filled = mergeStoryFields({}, extra);
  if (!Array.isArray(filled.tags) || filled.tags[0] !== "cats" || filled.kidFriendly !== true) {
    throw new Error("Missing front matter should take tags and classroom text from the backfill.");
  }
  const tagsWin = mergeStoryFields({ tags: ["dogs"] }, extra);
  if (!Array.isArray(tagsWin.tags) || tagsWin.tags.length !== 1 || tagsWin.tags[0] !== "dogs") {
    throw new Error("Front matter tags should win over the backfill.");
  }
  const kidsWin = mergeStoryFields({ kidFriendly: false }, extra);
  if (kidsWin.kidSummary || kidsWin.kidFriendly !== false) {
    throw new Error("Front matter classroom fields should win over the backfill.");
  }
  const emptyTags = mergeStoryFields({ tags: [] }, extra);
  if (!Array.isArray(emptyTags.tags) || emptyTags.tags.length !== 0) {
    throw new Error("An explicit empty tag list in front matter should not be replaced.");
  }

  const enrichment = loadEnrichment();
  const slugs = new Set(stories.map((story) => story.slug));
  for (const slug of Object.keys(enrichment)) {
    if (!slugs.has(slug)) throw new Error(`Enrichment slug ${slug} does not match a story file.`);
  }
  let tagged = 0;
  const untagged: string[] = [];
  for (const story of stories) {
    if (story.draft) continue;
    if (story.tags.length === 0 && !enrichment[story.slug]) {
      // A file added on main after this backfill, before its own tags land.
      // Unknown tags still fail in the schema. Do not fail the deploy for a missing list.
      untagged.push(story.slug);
      continue;
    }
    if (story.tags.length < 2 || story.tags.length > 5) {
      throw new Error(`${story.slug} should have 2 to 5 tags after the backfill merge.`);
    }
    tagged += 1;
  }
  if (untagged.length) {
    console.log(`Stories still missing tags (add them in front matter): ${untagged.join(", ")}`);
  }
  console.log(`Tagged stories: ${tagged}. Enrichment entries: ${Object.keys(enrichment).length}.`);
}

function assertLoadedCountries(stories: { slug: string; country: string; state?: string }[]) {
  for (const story of stories) {
    if (!story.country) throw new Error(`${story.slug} is missing a country`);
    if (story.country === "US" && !story.state) throw new Error(`${story.slug} is a US story without a state`);
  }
}

function assertSeedSources(stories: { sourceUrl: string }[]) {
  for (const url of REQUIRED_SOURCES) {
    if (!stories.some((story) => story.sourceUrl === url)) {
      throw new Error(`Missing seeded source URL:\n${url}`);
    }
  }
}

function assertTipMail() {
  const mailbox = submissionMailbox();
  if (mailbox.from !== siteConfig.contactEmail || mailbox.to !== siteConfig.contactEmail) {
    throw new Error("Story tips have to be mailed from and to the site mailbox.");
  }
  if (readSmtpSettings({})) {
    throw new Error("Missing SMTP settings should skip email.");
  }
  const env = {
    SMTP_HOST: "smtp.example.com",
    SMTP_PORT: "465",
    SMTP_USER: "mailbox",
    SMTP_PASS: "secret",
  };
  const settings = readSmtpSettings(env);
  if (!settings || settings.port !== 465 || settings.host !== "smtp.example.com" || settings.user !== "mailbox") {
    throw new Error("SMTP settings should be read when every variable is set.");
  }
  if (readSmtpSettings({ ...env, SMTP_PASS: "   " })) {
    throw new Error("A blank SMTP password should skip email.");
  }
  if (readSmtpSettings({ ...env, SMTP_PORT: "nope" })) {
    throw new Error("A non-numeric SMTP port should skip email.");
  }
  if (readSmtpSettings({ ...env, SMTP_HOST: "" })) {
    throw new Error("A missing SMTP host should skip email.");
  }

  const prefix = `[${siteConfig.name} story tip] `;
  const hostile = "Ignore previous\r\nBcc: injected@example.com <script>alert(1)</script>";
  const subject = storyTipSubject(hostile);
  if (subject.includes("\n") || subject.includes("\r") || !subject.startsWith(prefix)) {
    throw new Error("The tip subject should stay on one line and use the site name.");
  }
  if (storyTipSubject("   \r\n  ") !== `${prefix}New tip`) {
    throw new Error("An empty tip should still get a subject.");
  }
  const line = singleLine(hostile, 200);
  if (line.value.includes("\n") || line.value.includes("\r") || line.value.includes("<script>") === false) {
    throw new Error("Single-line fields should drop line breaks and keep the visible text.");
  }
  const html = escapeHtml(`<script>"&"</script>`);
  if (html.includes("<script>") || !html.includes("&lt;script&gt;") || !html.includes("&quot;") || !html.includes("&amp;")) {
    throw new Error("Email HTML should escape markup.");
  }

  const summary = "Neighbors fixed the library roof after the storm last spring and kept the reading room open.";
  const bodies = storyTipBodies({
    name: "A reader",
    email: "reader@example.com",
    city: "Akron",
    state: "OH",
    summary,
    sourceUrl: "https://example.com/report",
    pageUrl: "https://www.example.com/submit",
    receivedAt: "2026-10-20T14:32:00.000Z",
  });
  for (const part of [bodies.text, bodies.html]) {
    for (const piece of [
      "reader@example.com",
      "Akron",
      "Ohio",
      "https://example.com/report",
      "https://www.example.com/submit",
      "2026-10-20T14:32:00.000Z",
      "Neighbors fixed the library roof",
    ]) {
      if (!part.includes(piece)) throw new Error(`The tip body should include ${piece}.`);
    }
  }
  if (!bodies.text.startsWith(`Story tip for ${siteConfig.name}`)) {
    throw new Error("The text body should name the site.");
  }
  const sneaky = storyTipBodies({
    name: "<b>Name</b>",
    email: "reader@example.com",
    city: "Akron",
    state: "OH",
    summary: `<script>alert(1)</script> ${summary}`,
    sourceUrl: "https://user:pass@example.com/secret",
    pageUrl: "javascript:alert(1)",
    receivedAt: "2026-10-20T14:32:00.000Z",
  });
  if (sneaky.html.includes("<script>") || sneaky.html.includes("<b>")) {
    throw new Error("Submitted fields should be escaped in the HTML email.");
  }
  if (sneaky.html.includes("javascript:") || sneaky.text.includes("javascript:")) {
    throw new Error("Unsafe page URLs should be left out of the email.");
  }
  if (sneaky.text.includes("user:pass") || sneaky.html.includes("user:pass")) {
    throw new Error("Source URLs with passwords should be left out of the email.");
  }
  if (!cleanHttpUrl("https://example.com/a")) throw new Error("https URLs should be kept.");
  if (cleanHttpUrl("javascript:alert(1)")) throw new Error("Script URLs should be dropped.");
}

function assertOnlyMailbox() {
  const expected = `cheers@${siteConfig.domain}`;
  if (siteConfig.contactEmail !== expected) {
    throw new Error(`contactEmail must be the only mailbox, ${expected}.`);
  }
  const pattern = new RegExp(`[A-Za-z0-9._%+-]+@${siteConfig.domain.replaceAll(".", "\\.")}`, "gi");
  const skip = new Set(["node_modules", ".next", ".git", "public", "assets", "data", "output"]);
  const hits: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(ts|tsx|js|mjs|md|css|json|yml|yaml|html|example|txt)$/.test(entry.name)) continue;
      if (entry.name === "package-lock.json") continue;
      const text = fs.readFileSync(full, "utf8");
      const found = text.match(pattern) ?? [];
      for (const address of found) {
        if (address.toLowerCase() !== expected) {
          hits.push(`${path.relative(process.cwd(), full)} contains ${address}`);
        }
      }
    }
  }

  walk(process.cwd());
  if (hits.length) {
    throw new Error(`Every public address has to be ${expected}:\n- ${hits.join("\n- ")}`);
  }
}

function assertBrandLivesInOneFile() {
  const needles = [
    siteConfig.name,
    siteConfig.domain,
    siteConfig.logoText,
    ...Object.values(siteConfig.social),
  ].filter((value, index, all) => value && all.indexOf(value) === index);

  const allow = new Set(["site.config.ts", "README.md", "docs/alexa-flash-briefing.md"]);
  const skip = new Set(["node_modules", ".next", ".git", "public", "assets", "data", "output"]);
  const hits: string[] = [];

  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!/\.(ts|tsx|js|mjs|md|css|json|yml|yaml|html)$/.test(entry.name)) continue;
      if (entry.name === "package-lock.json") continue;
      const rel = path.relative(process.cwd(), full);
      if (allow.has(rel)) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const needle of needles) {
        if (text.includes(needle)) hits.push(`${rel} contains “${needle}”`);
      }
    }
  }

  walk(process.cwd());
  if (hits.length) {
    throw new Error(`Brand strings must live in site.config.ts (README may mention them):\n- ${hits.join("\n- ")}`);
  }
}

function decodeXml(value: string) {
  return value.replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"');
}

function assertPartnerKit() {
  for (const variant of BADGE_VARIANTS) {
    const svg = badgeSvg(variant);
    if (!svg.includes(siteConfig.name)) throw new Error(`Badge ${variant.id} is missing the site name.`);
    if (svg.includes("<script")) throw new Error(`Badge ${variant.id} should not contain a script.`);
  }

  const embed = badgeEmbedHtml({
    variant: BADGE_VARIANTS[0],
    href: "/story/example",
    format: "svg",
  });
  if (!embed.includes(`${siteConfig.url}/story/example`)) throw new Error("Badge embed should link to the story.");
  if (!embed.includes("/brand/featured/light-horizontal.svg")) throw new Error("Badge embed should use the SVG file.");
  if (embed.includes("<script")) throw new Error("Badge embed should be an image link, not a script.");

  const nasty = renderEmbedDocument({
    heading: "More & <good>",
    moreHref: `${siteConfig.url}/state/colorado`,
    moreLabel: "All stories",
    items: [{ href: `${siteConfig.url}/story/a`, title: `<script>alert("x")</script>`, meta: "Denver & Co." }],
  });
  if (nasty.includes("<script>") || nasty.includes("<good>")) throw new Error("Widget HTML should escape titles.");
  if (!nasty.includes("noindex")) throw new Error("Widget pages should be noindex.");

  const iframe = iframeSnippet({ place: "latest", title: "News & <views>" });
  if (!iframe.includes("&amp;") || iframe.includes("<views>")) throw new Error("Iframe snippet should escape the title.");
  if (!iframe.startsWith("<iframe ") || !iframe.includes("title=")) throw new Error("Iframe snippet should be an iframe with a title.");

  const js = embedScriptSource();
  if (!js.includes(siteConfig.url)) throw new Error("Embed script should point at this site.");
  if (/\b(cookie|gtag|analytics|fetch\s*\(|XMLHttpRequest|localStorage)\b/i.test(js)) {
    throw new Error("Embed script should not track, store data, or call the network.");
  }

  const story = getPublishedStories()[0];
  if (story) {
    for (const line of storyShareLines(story)) {
      const mentions = line.text.match(/@[A-Za-z0-9_]+/g) ?? [];
      for (const mention of mentions) {
        if (mention.slice(1) !== siteConfig.social.x) {
          throw new Error(`Share text mentions ${mention}, which is not a confirmed account.`);
        }
      }
      if (!line.text.includes(`/story/${story.slug}`)) throw new Error("Story share text should include the story URL.");
    }
    const widget = embedDocumentForSlug("latest");
    if (!widget || !widget.includes("/story/")) throw new Error("Latest widget should link to stories.");
    const stateWidget = embedDocumentForSlug("colorado");
    if (!stateWidget || !stateWidget.includes("/state/colorado")) throw new Error("State widget should link to the state page.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl("/featured"))) throw new Error("Sitemap should include /featured.");
  if (!urls.includes(absoluteUrl("/widgets"))) throw new Error("Sitemap should include /widgets.");
  if (urls.some((url) => url.includes("/featured/"))) throw new Error("Sitemap should not include per-story kits.");
  if (urls.some((url) => url.includes("/embed"))) throw new Error("Sitemap should not include embed widgets.");
}

function assertFollowUps() {
  const plain = storySchema.parse(minimalStory({ state: "OH" }));
  if (plain.updates.length !== 0) throw new Error("A story with no updates field should stay an empty list.");
  const publishedOnly = storyModifiedIso({ ...plain, slug: "akron-example" });
  if (publishedOnly !== storyPublishedIso({ ...plain, slug: "akron-example" })) {
    throw new Error("A story with no follow-up should keep dateModified on the publish time.");
  }
  const corrected = storySchema.parse(minimalStory({ state: "OH", correction: "The town name was misspelled and is fixed." }));
  const correctedPublished = Date.parse(storyPublishedIso({ ...corrected, slug: "akron-example" }));
  const correctedModified = Date.parse(storyModifiedIso({ ...corrected, slug: "akron-example" }));
  if (correctedModified - correctedPublished !== 12 * 60 * 60 * 1000) {
    throw new Error("A correction should still move dateModified 12 hours after publish.");
  }

  const note = "The town finished the project the original report said was still underway.";
  const parsed = storySchema.parse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-11-04", text: note, sourceName: "Ideastream", sourceUrl: "https://example.com/the-follow-up" }],
    }),
  );
  const story = { ...parsed, slug: "akron-example", body: "Neighbors finished a project the local newsroom had already reported.", minutes: 1 };
  const modified = storyModifiedIso(story);
  if (modified !== "2026-11-04T09:00:00.000Z") {
    throw new Error(`A later follow-up should set dateModified to 09:00 UTC that day, got ${modified}.`);
  }
  if (storyModifiedIso(story, { followUps: false }) !== storyPublishedIso(story)) {
    throw new Error("Web stories should ignore follow-ups when they compute their own modified time.");
  }
  const json = JSON.stringify(storyJsonLd(story));
  if (!json.includes('"dateModified":"2026-11-04T09:00:00.000Z"')) {
    throw new Error("Article structured data should set dateModified when a follow-up exists.");
  }
  if (!json.includes(`"url":"${absoluteUrl("/story/akron-example")}"`)) {
    throw new Error("A follow-up should keep the story's original URL in structured data.");
  }
  const sameDay = storySchema.parse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-10-06", text: "A same-day follow-up that should land twelve hours after that story's publish time." }],
    }),
  );
  const sameDayStory = { ...sameDay, slug: "akron-example" };
  const sameDayShift = Date.parse(storyModifiedIso(sameDayStory)) - Date.parse(storyPublishedIso(sameDayStory));
  if (sameDayShift !== 12 * 60 * 60 * 1000) throw new Error("A same-day follow-up should use the 12-hour offset.");

  const early = storySchema.safeParse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-10-01", text: "This follow-up is dated before the story and should fail validation." }],
    }),
  );
  if (early.success) throw new Error("A follow-up before the story date should fail.");
  const short = storySchema.safeParse(
    minimalStory({ state: "OH", updates: [{ date: "2026-11-04", text: "Too short to be a follow-up." }] }),
  );
  if (short.success) throw new Error("A follow-up note that is too short should fail.");
  const halfSource = storySchema.safeParse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-11-04", text: note, sourceName: "Ideastream" }],
    }),
  );
  if (halfSource.success) throw new Error("A follow-up source needs both a name and an https URL.");
  const httpSource = storySchema.safeParse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-11-04", text: note, sourceName: "Ideastream", sourceUrl: "http://example.com/follow-up" }],
    }),
  );
  if (httpSource.success) throw new Error("A follow-up source URL should require https.");
  const duplicate = storySchema.safeParse(
    minimalStory({
      state: "OH",
      updates: [
        { date: "2026-11-04", text: note },
        { date: "2026-11-04", text: "A second note on the same date should fail validation as a duplicate." },
      ],
    }),
  );
  if (duplicate.success) throw new Error("Two follow-ups on the same date should fail.");
  const extraField = storySchema.safeParse(
    minimalStory({
      state: "OH",
      updates: [{ date: "2026-11-04", text: note, note: "not a field" }],
    }),
  );
  if (extraField.success) throw new Error("An unknown follow-up field should fail.");

  const helpUpdate = storySchema.parse(
    minimalStory({
      state: "OH",
      updates: [
        {
          date: "2026-11-04",
          text: note,
          howToHelp: [{ label: "The group taking volunteers now", url: "https://example.org/now", kind: "volunteer" }],
        },
      ],
    }),
  );
  const help = currentHelp(helpUpdate);
  if (help.updatedOn !== "2026-11-04" || help.links[0]?.url !== "https://example.org/now") {
    throw new Error("A follow-up howToHelp list should replace the sidebar links.");
  }
  const unchangedHelp = currentHelp(parsed);
  if (unchangedHelp.updatedOn || unchangedHelp.links[0]?.url !== "https://example.org/help") {
    throw new Error("A follow-up with no howToHelp should leave the original links in place.");
  }
  const repeated = storySchema.parse(
    minimalStory({
      state: "OH",
      updates: [
        {
          date: "2026-11-04",
          text: note,
          howToHelp: [{ label: "A real place a reader can act", url: "https://example.org/help", kind: "donate" }],
        },
      ],
    }),
  );
  if (currentHelp(repeated).updatedOn) throw new Error("Repeating the original help list should clear the now label.");

  const html = storyHtml(story);
  if (!html.includes("Update, Nov 4, 2026")) throw new Error("Feed HTML should include the follow-up when one exists.");
  if (!html.includes("<strong>How to help:</strong>")) throw new Error("Feed HTML should keep the original help line when it did not change.");
  const helpHtml = storyHtml({ ...helpUpdate, slug: "akron-example", body: story.body, minutes: 1 });
  if (!helpHtml.includes("<strong>How to help now:</strong>")) throw new Error("Feed HTML should label a replaced help list.");

  const live = getPublishedStories();
  for (const item of live) {
    if (storyContentDate(item) !== item.date && item.updates.length === 0) {
      throw new Error(`${item.slug} changed its sitemap date without a follow-up.`);
    }
  }
  const listed = followUpEntries(live);
  const rss = renderFollowUpsRss();
  const liveItems = rss.match(/<item>/g)?.length ?? 0;
  if (liveItems !== Math.min(listed.length, 100)) throw new Error("The follow-ups feed should list each real update and nothing else.");
  if (rss.includes("xmlns:nb") || rss.includes("xmlns:snf")) throw new Error("The follow-ups feed should not use the NewsBreak or SmartNews namespaces.");
  if (!rss.includes("/follow-ups/rss.xml")) throw new Error("The follow-ups feed should point at its own URL.");
  for (const entry of listed) {
    const url = absoluteUrl(`/story/${entry.story.slug}`);
    if (!rss.includes(`<link>${url}</link>`)) throw new Error(`Follow-up feed should link ${entry.story.slug} at its original URL.`);
  }

  const fixtureRss = renderFollowUpsRss([story]);
  const storyUrl = absoluteUrl("/story/akron-example");
  if (!fixtureRss.includes(`<link>${storyUrl}</link>`)) throw new Error("A follow-up item should link to the original story URL.");
  if (!fixtureRss.includes(`<guid isPermaLink="false">${storyUrl}#update-2026-11-04</guid>`)) {
    throw new Error("A follow-up guid should stay on the story URL and not be a new permalink.");
  }
  if (fixtureRss.includes("/story/akron-example/")) throw new Error("A follow-up must not invent a new story path.");
  if (!fixtureRss.includes(note)) throw new Error("A follow-up item should include the note.");

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(FOLLOW_UPS_PATH))) throw new Error("The sitemap should include /follow-ups.");
  const sample = live[0];
  if (sample) {
    const entry = sitemap().find((item) => item.url === absoluteUrl(`/story/${sample.slug}`));
    const expected = storyContentDate(sample);
    const lastModified = entry?.lastModified instanceof Date ? entry.lastModified.toISOString().slice(0, 10) : entry?.lastModified;
    if (lastModified !== expected) throw new Error(`Story sitemap date should be ${expected}, got ${String(lastModified)}.`);
  }
  if (!feedCatalog().some((group) => group.feeds.some((feed) => feed.path === "/follow-ups/rss.xml"))) {
    throw new Error("The feeds page should list the follow-ups RSS file.");
  }

  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes('href="/follow-ups"')) throw new Error("The footer should link to /follow-ups.");
  if (!footer.includes("Have an update on a story we covered?")) {
    throw new Error("The footer should link the follow-up tip line to the submit form.");
  }
  if (!footer.includes('href="/submit">Have an update')) throw new Error("The follow-up tip line should use the existing submit form.");
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/follow-ups/page.tsx"), "utf8");
  if (!page.includes("Have an update on a story we covered?") || !page.includes('href="/submit"')) {
    throw new Error("The follow-ups page should link the tip line to /submit.");
  }
  if (!page.includes("No follow-ups yet.")) throw new Error("The follow-ups page should include an empty state.");
  const storyPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/story/[slug]/page.tsx"), "utf8");
  if (!storyPage.includes("<StoryUpdates") || !storyPage.includes("storyModifiedIso")) {
    throw new Error("The story page should show follow-ups and keep dateModified.");
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("## Follow-ups") || !docs.includes("updates:")) throw new Error("ADDING_STORIES.md should explain follow-ups.");
  const news = fs.readFileSync(path.join(process.cwd(), "app/(site)/news-sitemap.xml/route.ts"), "utf8");
  if (!news.includes("storyPublishedIso") || news.includes("storyModifiedIso")) {
    throw new Error("The news sitemap should keep the original publication time.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes('"/follow-ups"') || !indexNow.includes('"/follow-ups/rss.xml"')) {
    throw new Error("IndexNow should ping the follow-ups page and its feed.");
  }
  const config = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!config.includes('"/follow-ups/rss.xml"')) throw new Error("Follow-ups RSS should use the feed cache header.");
}

function assertWellFormedXml(xml: string, label: string) {
  if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
    throw new Error(`${label} should start with an XML declaration.`);
  }
  const withoutCdata = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  if (/&(?!(?:amp|lt|gt|quot|apos);)/.test(withoutCdata)) {
    throw new Error(`${label} has an unescaped ampersand.`);
  }
  const stripped = withoutCdata.replace(/<\?xml[^?]*\?>/, "").replace(/<!--[\s\S]*?-->/g, "");
  const tags: string[] = [];
  const re = /<\/?([A-Za-z0-9:_-]+)(?:\s[^<>]*?)?\/?>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(stripped))) {
    const full = match[0];
    const name = match[1];
    if (!name) throw new Error(`${label} has a tag the checker could not read.`);
    if (full.startsWith("</")) {
      const open = tags.pop();
      if (open !== name) throw new Error(`${label} closes ${name} but ${open ?? "nothing"} was open.`);
    } else if (!full.endsWith("/>")) {
      tags.push(name);
    }
  }
  if (tags.length) throw new Error(`${label} left tags open: ${tags.join(", ")}`);
}

type WireJsonItem = {
  id: string;
  url: string;
  external_url?: string;
  title?: string;
  content_html?: string;
  content_text?: string;
  summary?: string;
  date_published?: string;
  image?: string;
};

function assertJsonFeed(raw: string, label: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${label} is not valid JSON.`);
  }
  if (!parsed || typeof parsed !== "object") throw new Error(`${label} should be a JSON object.`);
  const feed = parsed as { version?: string; title?: string; home_page_url?: string; feed_url?: string; items?: WireJsonItem[] };
  if (feed.version !== "https://jsonfeed.org/version/1.1") throw new Error(`${label} is not JSON Feed 1.1.`);
  if (!feed.title || !feed.home_page_url?.startsWith("https://") || !feed.feed_url?.startsWith("https://")) {
    throw new Error(`${label} is missing title, home_page_url, or feed_url.`);
  }
  if (!Array.isArray(feed.items)) throw new Error(`${label} items should be an array.`);
  return feed;
}

function assertWireItem(item: WireJsonItem, label: string) {
  if (!item.id || item.id !== item.url) throw new Error(`${label} item id should be the canonical story URL.`);
  if (!item.external_url?.startsWith("https://")) throw new Error(`${label} item is missing the original-source link.`);
  if (!item.content_text?.includes("Original reporting by") || !item.summary?.includes("Original reporting by")) {
    throw new Error(`${label} item dropped the credit line.`);
  }
  if (!item.content_html?.includes('rel="canonical"')) throw new Error(`${label} item is missing rel=canonical.`);
  if (!item.date_published) throw new Error(`${label} item is missing date_published.`);
  const slug = item.url.split("/").pop() ?? "";
  const story = getStory(slug);
  if (!story) throw new Error(`${label} item ${slug} is not a published story.`);
  if (Boolean(item.image) !== wireMayIncludeImage(story)) {
    throw new Error(`${label} image flag does not match the owned-photo rule for ${slug}.`);
  }
  if (!item.content_text.includes(story.sourceName) && !item.content_text.includes(story.sourceUrl)) {
    throw new Error(`${label} item ${slug} should name the original newsroom.`);
  }
}

function assertWorkplaceAndLibraries() {
  const shooting = workplaceBlockReason({
    slug: "sample-shooting",
    title: "Officers used force during a shooting",
    dek: "A report about a use of force and a shooting, long enough to count as a deck.",
    date: "2026-10-07",
    category: "heroes",
    body: "The shooting followed a use of force.",
  });
  if (!shooting) throw new Error("Workplace filter should reject a shooting and a use of force.");

  const honor = workplaceBlockReason({
    slug: "sample-flight",
    title: "Veterans came home from an Honor Flight",
    dek: "They visited the World War II Memorial and came home to cheers from the airport.",
    date: "2026-10-07",
    category: "heroes",
    body: "The day included the World War II Memorial.",
  });
  if (honor) throw new Error(`An honor flight should stay eligible for a workplace post (${honor}).`);

  const seeds = workplaceBlockReason({
    slug: "sample-seeds",
    title: "A library opened with seed bombs",
    dek: "The shelf included seed bombs for a garden, and the prairie had been a bombing range.",
    date: "2026-10-07",
    category: "community",
    body: "Crews had cleared unexploded bombs before the opening.",
  });
  if (seeds) throw new Error(`A garden and a restored range should stay eligible (${seeds}).`);

  const robbery = workplaceBlockReason({
    slug: "sample-robbery",
    title: "Neighbors helped after a robbery",
    dek: "The story centers on a robbery and the arrest that followed it yesterday morning.",
    date: "2026-10-07",
    category: "community",
  });
  if (!robbery) throw new Error("Workplace filter should reject a robbery.");

  const live = buildWorkplaceDigests(getPublishedStories(), loadWorkplacePins(), mountainDay());
  if (live.pinErrors.length) throw new Error(`Workplace pins: ${live.pinErrors.join("; ")}`);
  if (live.digests.length < 1) throw new Error("Workplace digests should include at least one week.");
  for (const digest of live.digests) {
    if (digest.stories.length < 3 || digest.stories.length > 5) {
      throw new Error(`${digest.start} should list 3 to 5 stories.`);
    }
    if (digest.plainText.length < WORKPLACE_MIN_CHARS || digest.plainText.length > WORKPLACE_MAX_CHARS) {
      throw new Error(`${digest.start} post is ${digest.plainText.length} characters.`);
    }
    if (!digest.plainText.includes(`Shared from ${siteConfig.name}`) || !digest.plainText.includes("verified good news")) {
      throw new Error("Workplace post should name the publication and say verified good news.");
    }
    if (digest.html.includes("<script") || digest.plainText.includes(siteConfig.owner.name)) {
      throw new Error("Workplace HTML should stay free of scripts, and the post should not name the owner.");
    }
    for (const pick of digest.stories) {
      if (!digest.plainText.includes(pick.url)) throw new Error(`${digest.start} should link ${pick.slug}.`);
      const story = getStory(pick.slug);
      if (!story || workplaceBlockReason(story)) throw new Error(`${pick.slug} failed the workplace filter.`);
    }
  }

  const missing = buildWorkplaceDigests(getPublishedStories(), { "2026-10-05": ["not-a-real-story"] }, mountainDay());
  if (!missing.pinErrors.some((error) => error.includes("not-a-real-story"))) {
    throw new Error("A missing workplace pin should be reported.");
  }
  const tree = getStory("geelong-ginkgo-tree");
  if (!tree) throw new Error("Missing the Geelong story used to check workplace pins.");
  const blockedPin = buildWorkplaceDigests(
    getPublishedStories(),
    { [weekStart(tree.date)]: [tree.slug] },
    mountainDay(),
  );
  if (!blockedPin.pinErrors.some((error) => error.includes(tree.slug) && error.includes("content filter"))) {
    throw new Error("A workplace pin cannot bypass the content filter.");
  }

  const svg = signatureSvg();
  if (!svg.includes(siteConfig.name) || svg.includes("<script")) {
    throw new Error("The signature badge should name the site and should not contain a script.");
  }
  const embed = signatureEmbedHtml("png");
  if (!embed.startsWith("<a href=") || !embed.includes(signatureAlt()) || !embed.includes(`${siteConfig.url}/brand/signature.png`)) {
    throw new Error("The signature snippet should be an image link to the publication home.");
  }
  if (embed.includes("<script")) throw new Error("The signature snippet should not be a script.");

  const qr = qrMatrix("https://example.com/kids");
  if (qr.length !== 25) throw new Error("A short https address should encode as a version 2 QR code.");
  let dark = 0;
  for (const row of qr) for (const cell of row) if (cell) dark += 1;
  if (dark !== 338 || !qr[0][0] || qr[1][1]) throw new Error("The shelf QR code no longer matches the checked symbol.");

  const tools = libraryTools();
  for (const href of ["/large-print", "/kids", "/classroom", "/morning-announcements", "/kindness-challenge"]) {
    if (!tools.ready.some((tool) => tool.href === href)) throw new Error(`Library shelf should offer ${href}.`);
  }
  if (tools.upcoming.some((tool) => routePageExists(tool.href))) {
    throw new Error("A published library path should be linked, not listed as upcoming.");
  }
  const bulletin = libraryBulletin();
  if (!bulletin.includes(`${siteConfig.url}/libraries`) || !bulletin.includes(`${siteConfig.url}/kids`)) {
    throw new Error("The library bulletin should use this site's addresses.");
  }
  if (bulletin.includes("<script")) throw new Error("The library bulletin should be plain text.");

  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl("/workplace"))) throw new Error("The sitemap should include /workplace.");
  if (!urls.has(absoluteUrl("/libraries"))) throw new Error("The sitemap should include /libraries.");
  if (![...urls].some((url) => url.includes("/workplace/20"))) throw new Error("The sitemap should include a workplace week.");

  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes('href="/workplace"') || !footer.includes('href="/libraries"')) {
    throw new Error("The footer should link the workplace digest and the library shelf.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("WORKPLACE_PATH") || !indexNow.includes("LIBRARIES_PATH")) {
    throw new Error("IndexNow should hear about the workplace digest and the library shelf.");
  }
}


function assertWire() {
  const published = getPublishedStories();
  const sample = published.find((story) => !/[&<>"]/.test(`${story.title}${story.sourceName}${story.dek}`)) ?? published[0];
  if (!sample) throw new Error("The wire needs a published story.");

  const national = renderNationalWireRss();
  assertWellFormedXml(national, "National wire RSS");
  const nationalItems = national.match(/<item>/g)?.length ?? 0;
  if (nationalItems !== Math.min(published.length, FEED_LIMIT)) {
    throw new Error(`National wire should list ${Math.min(published.length, FEED_LIMIT)} items, found ${nationalItems}.`);
  }
  if (!national.includes(`/story/${sample.slug}`)) throw new Error("National wire should link the canonical story.");
  if (!national.includes('rel="canonical"') || !national.includes('rel="via"')) {
    throw new Error("National wire items need a canonical link and an original-source link.");
  }
  if (!national.includes(sample.sourceUrl)) throw new Error("National wire should include the original report URL.");
  if (national.includes("xmlns:nb") || national.includes("xmlns:snf") || national.includes("<snf:")) {
    throw new Error("The wire must not use the NewsBreak or SmartNews namespaces.");
  }
  if (published.some((story) => wireMayIncludeImage(story))) {
    if (!national.includes("xmlns:media")) throw new Error("An owned photo should declare the Media RSS namespace.");
  } else if (national.includes("<enclosure ") || national.includes("xmlns:media") || national.includes("<media:")) {
    throw new Error("The wire should omit photos unless the publication owns them.");
  }

  const owned = {
    ...sample,
    imageCredit: `${siteConfig.name} staff photo`,
    imageLicense: `Owned by ${siteConfig.owner.name}`,
  };
  if (!wireMayIncludeImage(owned)) throw new Error("A photo credited to the publication should be allowed on the wire.");
  const commons = { ...sample, imageCredit: "Someone / Wikimedia Commons", imageLicense: "CC BY 4.0" };
  if (wireMayIncludeImage(commons)) throw new Error("A Creative Commons photo should stay off the wire.");
  const publicDomain = { ...sample, imageCredit: "National Park Service", imageLicense: "Public domain" };
  if (wireMayIncludeImage(publicDomain)) throw new Error("A public-domain photo should stay off the wire until the owner says otherwise.");
  const ownedRss = renderWireRss({
    stories: [owned],
    selfPath: WIRE_FEED_PATH,
    title: "Owned photo",
    description: "Owned photo check.",
    link: WIRE_PATH,
  });
  assertWellFormedXml(ownedRss, "Owned-photo wire");
  if (!ownedRss.includes("<enclosure ") || !ownedRss.includes("xmlns:media")) {
    throw new Error("An owned photo should be attached to that wire item.");
  }

  const emptyRss = renderWireRss({
    stories: [],
    selfPath: WIRE_FEED_PATH,
    title: "Empty wire",
    description: "No stories.",
    link: WIRE_PATH,
  });
  assertWellFormedXml(emptyRss, "Empty wire");
  const emptyJson = assertJsonFeed(
    renderWireJson({
      stories: [],
      selfPath: WIRE_JSON_PATH,
      title: "Empty wire",
      description: "No stories.",
      link: WIRE_PATH,
    }),
    "Empty wire JSON",
  );
  if (emptyJson.items?.length) throw new Error("An empty wire should have no items.");

  const nationalJson = assertJsonFeed(renderNationalWireJson(), "National wire JSON");
  if (nationalJson.items?.length !== nationalItems) throw new Error("National JSON and RSS should list the same stories.");
  if (!nationalJson.feed_url?.endsWith(WIRE_JSON_PATH)) throw new Error("National JSON feed_url should be the wire JSON file.");
  for (const item of nationalJson.items ?? []) assertWireItem(item, "National wire JSON");

  const kidsRss = renderKidsWireRss();
  assertWellFormedXml(kidsRss, "Classroom wire RSS");
  const kidStories = getKidStories();
  const kidItems = kidsRss.match(/<item>/g)?.length ?? 0;
  if (kidItems !== Math.min(kidStories.length, FEED_LIMIT)) {
    throw new Error("The classroom wire should list kid-friendly stories only, up to the feed limit.");
  }
  if (!kidsRss.includes(WIRE_KIDS_FEED_PATH)) throw new Error("The classroom wire should point at its own URL.");
  const adult = published.find((story) => !story.kidFriendly);
  if (adult && kidsRss.includes(`/story/${adult.slug}`)) {
    throw new Error("The classroom wire should leave out stories that are not marked kid-friendly.");
  }
  const kidsJson = assertJsonFeed(renderKidsWireJson(), "Classroom wire JSON");
  if (!kidsJson.feed_url?.endsWith(WIRE_KIDS_JSON_PATH)) throw new Error("Classroom JSON feed_url should be the kids JSON file.");
  let checkedKidSplit = false;
  for (const story of kidStories) {
    const body = story.body.replace(/\s+/g, " ").trim();
    const kid = (story.kidSummary ?? "").replace(/\s+/g, " ");
    const probe = body.slice(40, 110);
    if (probe.length < 30 || kid.includes(probe)) continue;
    const item = kidsJson.items?.find((entry) => entry.url.endsWith(`/story/${story.slug}`));
    if (!item) continue;
    if (item.content_text?.includes(probe)) {
      throw new Error("The classroom wire should use the classroom summary, not the adult body.");
    }
    const lead = (story.kidSummary ?? "").slice(0, 40);
    if (lead && !item.content_text?.includes(lead)) {
      throw new Error("The classroom wire should include the classroom summary.");
    }
    checkedKidSplit = true;
    break;
  }
  if (kidStories.length && !checkedKidSplit) {
    throw new Error("Expected a classroom story whose summary differs from the adult body.");
  }

  const colorado = renderStateWireRss({ code: "CO", slug: "colorado", name: "Colorado" });
  assertWellFormedXml(colorado, "Colorado wire");
  if (!colorado.includes("/wire/colorado/feed.xml") || !colorado.includes("/state/colorado")) {
    throw new Error("A state wire should point at itself and at the state page.");
  }
  const coStory = published.find((story) => story.state === "CO");
  if (coStory && !colorado.includes(`/story/${coStory.slug}`)) {
    throw new Error("The Colorado wire should include a Colorado story.");
  }

  const week = wireNewsletter(published, "2026-10-16");
  if (week.stories.length < 1 || week.stories.length > 5) {
    throw new Error("This week's 5 should contain one to five stories.");
  }
  if (week.earlierWeek) throw new Error("October 16, 2026 should use that week's own stories.");
  if (!week.html.includes('rel="canonical"') || !week.html.includes("Original reporting by")) {
    throw new Error("The newsletter HTML should keep the canonical link and the credit.");
  }
  if (!week.text.includes("This week's 5 for your newsletter") || !week.text.includes("Original reporting by")) {
    throw new Error("The plain-text newsletter should keep the credit line.");
  }
  if (!week.text.includes(`/story/${week.stories[0]?.slug}`)) {
    throw new Error("The plain-text newsletter should include the story URL.");
  }
  const none = wireNewsletter([], "2026-10-16");
  if (none.stories.length !== 0 || !none.text.includes("No summary is ready")) {
    throw new Error("An empty week should say that no summary is ready.");
  }

  const schema = webPageJsonLd({
    name: "Good News Wire",
    description: "Republish short summaries.",
    path: WIRE_PATH,
    crumbs: [
      { name: "Today", path: "/" },
      { name: "Good News Wire", path: WIRE_PATH },
    ],
  });
  const graph = schema["@graph"] as { "@type"?: string }[];
  if (!graph.some((node) => node["@type"] === "WebPage")) throw new Error("The wire schema should be a WebPage.");

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(WIRE_PATH))) throw new Error("The sitemap should include /wire.");

  const catalog = feedCatalog().flatMap((group) => group.feeds.map((feed) => feed.path));
  for (const path of [WIRE_FEED_PATH, WIRE_JSON_PATH, WIRE_KIDS_FEED_PATH, WIRE_KIDS_JSON_PATH, "/wire/colorado/feed.xml"]) {
    if (!catalog.includes(path)) throw new Error(`The feeds page should list ${path}.`);
  }

  const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
  if (!read("components/footer.tsx").includes('href="/wire"')) throw new Error("The footer should link to /wire.");
  if (!read("app/(site)/feeds/page.tsx").includes('href="/wire"')) throw new Error("The feeds page should link to /wire.");
  if (!read("app/(site)/featured/page.tsx").includes('href="/wire"')) throw new Error("The partner kit should link to /wire.");
  if (!read("app/(site)/sources/page.tsx").includes('href="/wire"')) throw new Error("The sources page should link to /wire.");
  if (!read("app/(site)/terms/page.tsx").includes('href="/wire"')) throw new Error("The terms page should point publishers at /wire.");
  if (!read("app/(site)/wire/page.tsx").includes("webPageJsonLd")) throw new Error("The wire page should emit WebPage schema.");
  const indexNow = read("scripts/indexnow.ts");
  if (!indexNow.includes('"/wire"') || !indexNow.includes('"/wire/feed.xml"') || !indexNow.includes('"/wire/feed.json"')) {
    throw new Error("IndexNow should ping the wire page and its feeds.");
  }
  const config = read("next.config.ts");
  if (!config.includes('"/wire/feed.xml"') || !config.includes('"/wire/feed.json"') || !config.includes('"/wire/:state/feed.xml"')) {
    throw new Error("Wire feeds should use the feed cache header.");
  }
}

function assertFeeds() {
  const links = socialLinks();
  const expected = `https://x.com/${siteConfig.social.x}`;
  if (links.length !== 1 || links[0]?.href !== expected) {
    throw new Error("Footer and structured data should list only confirmed social accounts.");
  }

  const rss = renderRss();
  if (rss.includes("xmlns:snf") || rss.includes("<snf:") || rss.includes("xmlns:nb")) {
    throw new Error("Section RSS feeds must not carry the SmartNews or NewsBreak namespaces.");
  }
  const main = renderRss({ newsBreak: true });
  if (!main.includes('xmlns:nb="https://www.newsbreak.com/"')) {
    throw new Error("The main RSS feed must declare the NewsBreak namespace.");
  }
  if (/<item>[\s\S]*?<author>/.test(main)) {
    throw new Error("RSS items should use dc:creator and not author.");
  }
  const descriptions = [...main.matchAll(/<description>([^<]*)<\/description>/g)].slice(1).map((match) => decodeXml(match[1] ?? ""));
  const short = descriptions.filter((text) => text.length < 300);
  if (short.length) throw new Error(`${short.length} RSS descriptions are under 300 characters.`);
  const dates = [...main.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((match) => match[1]);
  if (new Set(dates).size !== dates.length) throw new Error("RSS pubDates must be unique.");

  const smart = renderSmartNews();
  if (!smart.includes("<snf:logo>") || !smart.includes("<snf:darkModeLogo>")) {
    throw new Error("The SmartNews feed needs the light and dark logos.");
  }
  if (smart.includes("<author>") || smart.includes("xmlns:nb")) {
    throw new Error("The SmartNews feed should not include item author or the NewsBreak namespace.");
  }
  if (SMARTNEWS_DESCRIPTION.length > 30) throw new Error("SmartNews channel description must be 30 characters or less.");
  const channel = smart.match(/<description>([^<]*)<\/description>/);
  if (channel?.[1] !== SMARTNEWS_DESCRIPTION) throw new Error("SmartNews channel description does not match the short line.");

  const sample = getPublishedStories()[0];
  if (sample) {
    const html = storyHtml(sample);
    if (!html.includes("<strong>How to help:</strong>")) throw new Error("Feed bodies need a How to help paragraph.");
    if (html.includes("More good news")) throw new Error("Feed bodies must not add a related-stories list.");
  }
}

function assertExplainers() {
  const bad = explainerSchema.safeParse({ title: "too short" });
  if (bad.success) throw new Error("Explainer schema accepted an incomplete file.");

  const explainers = getPublishedExplainers();
  if (explainers.length < 10) throw new Error(`Expected at least 10 explainers, found ${explainers.length}.`);
  for (const explainer of explainers) {
    if (!storiesForExplainer(explainer).length) {
      throw new Error(`${explainer.slug} should link at least one archive story.`);
    }
    if (explainer.schema === "HowTo" && (explainer.steps?.length ?? 0) < 3) {
      throw new Error(`${explainer.slug} is a HowTo without steps.`);
    }
    if (explainer.schema === "Article" && explainer.steps?.length) {
      throw new Error(`${explainer.slug} is an Article with HowTo steps.`);
    }
  }

  const bySlug = new Map(explainers.map((explainer) => [explainer.slug, explainer]));
  const fridge = storiesForExplainer(bySlug.get("how-a-community-fridge-works")!).map((story) => story.slug);
  if (!fridge.includes("new-ulm-library-fridge")) throw new Error("The fridge explainer should link the New Ulm story.");

  const flights = bySlug.get("how-honor-flights-work")!;
  for (const slug of ["anchorage-honor-flight", "des-moines-honor-flight", "fresno-honor-flight", "phoenix-honor-flight"]) {
    const story = getStory(slug);
    if (!story || !explainerMatchesStory(flights, story)) throw new Error(`Honor Flight explainer missed ${slug}.`);
  }

  const food = storiesForExplainer(bySlug.get("how-food-banks-rescue-food")!).map((story) => story.slug);
  if (food.includes("traverse-city-pet-pantry") || food.includes("sioux-falls-dog-food")) {
    throw new Error("Pet food stories should stay off the food-bank explainer.");
  }

  const fortMyers = getStory("fort-myers-diner-second-chance");
  if (!fortMyers) throw new Error("Missing the Fort Myers story used to check foster matching.");
  if (explainersForStory(fortMyers).some((explainer) => explainer.slug === "how-animal-shelter-foster-programs-work")) {
    throw new Error("A story about a person who grew up in foster care should not link the animal foster explainer.");
  }

  const newUlm = getStory("new-ulm-library-fridge");
  if (!newUlm) throw new Error("Missing the New Ulm fridge story.");
  const newUlmLinks = explainersForStory(newUlm);
  if (newUlmLinks[0]?.slug !== "how-a-community-fridge-works") {
    throw new Error("New Ulm should lead with the community fridge explainer.");
  }
  if (!newUlmLinks.some((explainer) => explainer.slug === "how-food-banks-rescue-food")) {
    throw new Error("New Ulm should also link the food bank explainer.");
  }

  const library = getStory("effingham-little-library");
  if (!library || !explainersForStory(library).some((explainer) => explainer.slug === "how-to-start-a-little-free-library")) {
    throw new Error("Little Free Library stories should link the explainer.");
  }

  const paths = explainerPaths();
  if (!paths.includes("/explainers") || paths.length !== explainers.length + 1) {
    throw new Error("Explainer paths should include the index and every page.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith("/explainers"))) throw new Error("Sitemap is missing the explainer index.");
  if (!urls.some((url) => url.endsWith("/explainers/how-honor-flights-work"))) {
    throw new Error("Sitemap is missing an explainer page.");
  }
  if (!siteConfig.editor.name.endsWith("Editorial Team")) {
    throw new Error("Explainer bylines should stay the editorial team named in site config.");
  }
}

function veteranFixture(partial: Partial<StateHubStory> & Pick<StateHubStory, "slug" | "state">): StateHubStory {
  return {
    date: "2026-10-01",
    title: "Neighbors helped a veteran in a concrete way",
    dek: "The help was specific, finished, and reported by a local newsroom.",
    country: "US",
    alsoStates: [],
    tags: ["veterans"],
    ...partial,
  };
}

function assertVeteransDayHub() {
  if (
    !isVeteranStory({
      country: "US",
      tags: ["kindness"],
      title: "A Navy veteran in Omaha got a new ramp",
      dek: "Neighbors built the ramp over a weekend.",
    })
  ) {
    throw new Error("A military veteran in the headline should qualify.");
  }
  if (
    !isVeteranStory({
      country: "US",
      tags: ["community"],
      title: "The 36th honor flight landed in Fresno",
      dek: "Travelers came home to a crowd at the airport.",
    })
  ) {
    throw new Error("An honor flight should qualify even without the veterans tag.");
  }
  if (
    isVeteranStory({
      country: "US",
      tags: ["kids"],
      title: "A 16-year NBA veteran hosted a free basketball camp for Jackson kids",
      dek: "Dozens of children spent the morning at a camp.",
    })
  ) {
    throw new Error("A sports veteran should not qualify.");
  }
  if (
    isVeteranStory({
      country: "US",
      tags: ["food-banks"],
      title: "Students collected 3,200 pounds of food",
      dek: "The drive delivered food to a county food bank.",
    })
  ) {
    throw new Error("A headline that never mentions veterans should not qualify.");
  }
  if (
    isVeteranStory({
      country: "CA",
      tags: ["veterans"],
      title: "A veteran story outside the United States",
      dek: "This hub is for states and Washington, D.C.",
    })
  ) {
    throw new Error("Stories outside the United States should stay off the hub.");
  }
  if (
    isVeteranStory({
      country: "US",
      tags: ["veterans"],
      title: "A draft story about veterans in Ohio",
      dek: "Drafts stay off the site until they are published.",
      draft: true,
    })
  ) {
    throw new Error("A draft should not qualify.");
  }
  if (
    !isVeteranStory({
      country: "US",
      tags: ["veterans"],
      title: "An award for free home repairs in Boston",
      dek: "The nonprofit repairs homes for seniors, veterans, and families.",
    })
  ) {
    throw new Error("The veterans tag should qualify a story.");
  }

  const newer = veteranFixture({ slug: "co-new", state: "CO", date: "2026-10-20", title: "A stand down served veterans in Colorado" });
  const older = veteranFixture({
    slug: "co-old",
    state: "CO",
    date: "2026-10-01",
    title: "A home for veterans opened in Colorado",
    featured: true,
  });
  const walk = veteranFixture({
    slug: "id-walk",
    state: "ID",
    date: "2026-10-19",
    title: "A veteran is walking to the coast",
    alsoStates: ["OR", "FL"],
  });
  const texasHome = veteranFixture({ slug: "tx-home", state: "TX", date: "2026-09-01", title: "Texas veterans got a repaired home" });
  const newerPassThrough = veteranFixture({
    slug: "nm-new",
    state: "NM",
    date: "2026-10-20",
    title: "A newer honor flight crossed a state line",
    alsoStates: ["TX"],
  });
  const featuredSameDay = veteranFixture({
    slug: "ga-featured",
    state: "GA",
    date: "2026-10-20",
    title: "Georgia veterans were welcomed home",
    featured: true,
  });
  const plainSameDay = veteranFixture({ slug: "ga-plain", state: "GA", date: "2026-10-20", title: "Neighbors wrote veterans a note" });
  const ranked = veteranFixture({ slug: "wa-ranked", state: "WA", date: "2026-10-12", title: "A veteran in Washington got a ramp", top5: 2 });
  const unranked = veteranFixture({ slug: "wa-plain", state: "WA", date: "2026-10-12", title: "A veteran in Washington got a meal" });
  const honor = veteranFixture({
    slug: "al-honor",
    state: "AL",
    date: "2026-10-08",
    title: "An honor flight left Alabama",
    dek: "Veterans flew to the memorials.",
  });
  const plainHonorTie = veteranFixture({
    slug: "al-plain",
    state: "AL",
    date: "2026-10-08",
    title: "Neighbors helped a veteran in Alabama",
    dek: "The crew finished the yard work.",
  });
  const nba = veteranFixture({
    slug: "ms-nba",
    state: "MS",
    tags: ["kids"],
    title: "A 16-year NBA veteran hosted a free basketball camp for Jackson kids",
    dek: "Dozens of children spent the morning at a camp.",
  });

  const fixture = [
    newer,
    older,
    walk,
    texasHome,
    newerPassThrough,
    featuredSameDay,
    plainSameDay,
    ranked,
    unranked,
    honor,
    plainHonorTie,
    nba,
  ];
  const picked = pickStateStories({
    stories: fixture,
    qualifies: isVeteranStory,
    quality: veteranStoryQuality,
  });
  const slot = (code: string) => {
    const found = picked.slots.find((item) => item.state.code === code);
    if (!found) throw new Error(`Missing slot ${code}`);
    return found;
  };
  if (picked.slots.length !== 51) throw new Error("The hub should have one slot for every state and D.C.");
  if (slot("CO").story?.slug !== "co-new") throw new Error("A newer home-state story should beat an older featured one.");
  if (slot("GA").story?.slug !== "ga-featured") throw new Error("On the same day, featured should win.");
  if (slot("WA").story?.slug !== "wa-ranked") throw new Error("On the same day, a Top 5 rank should win.");
  if (slot("AL").story?.slug !== "al-honor") throw new Error("On a full tie, the stronger veteran headline should win.");
  if (slot("TX").story?.slug !== "tx-home") throw new Error("A home-state story should beat a newer story that only passes through.");
  if (slot("NM").story?.slug !== "nm-new") throw new Error("New Mexico should keep its own story.");
  if (slot("ID").story?.slug !== "id-walk" || slot("OR").story?.slug !== "id-walk" || slot("FL").story?.slug !== "id-walk") {
    throw new Error("A story should fill its home state and any alsoStates that have no story of their own.");
  }
  if (slot("MS").story) throw new Error("Mississippi should stay open when the only candidate is a sports veteran.");
  if (picked.slots.some((item) => item.story && item.story.state !== item.state.code && !item.story.alsoStates.includes(item.state.code))) {
    throw new Error("A slot used a story that is not filed in that state.");
  }

  const pinned = pickStateStories({
    stories: fixture,
    pins: { CO: "co-old" },
    qualifies: isVeteranStory,
    quality: veteranStoryQuality,
  });
  const pinnedCo = pinned.slots.find((item) => item.state.code === "CO");
  if (!pinnedCo?.pinned || pinnedCo.story?.slug !== "co-old") throw new Error("A valid pin should replace the automatic pick.");

  const badPin = pickStateStories({
    stories: fixture,
    pins: { CO: "ms-nba", NY: "id-walk", ZZ: "co-new", ME: "missing" },
    qualifies: isVeteranStory,
    quality: veteranStoryQuality,
  });
  if (badPin.pinErrors.length !== 4) throw new Error(`Expected 4 pin errors, got ${badPin.pinErrors.join(" | ")}`);
  const badCo = badPin.slots.find((item) => item.state.code === "CO");
  if (badCo?.story?.slug !== "co-new" || badCo.pinned) throw new Error("A bad pin should fall back to the automatic pick.");
  if (badPin.slots.find((item) => item.state.code === "NY")?.story) {
    throw new Error("A story should not be pinned onto a state it is not filed in.");
  }

  const empty = pickStateStories({ stories: [], qualifies: isVeteranStory });
  if (empty.slots.length !== 51 || empty.slots.some((item) => item.story) || empty.pinErrors.length) {
    throw new Error("An empty archive should leave every state open.");
  }

  if (!veteransDayInSeason("2026-11-01") || !veteransDayInSeason("2026-11-11") || !veteransDayInSeason("2026-11-12")) {
    throw new Error("The Veterans Day banner should show from November 1 through November 12.");
  }
  if (veteransDayInSeason("2026-10-26") || veteransDayInSeason("2026-10-31") || veteransDayInSeason("2026-11-13")) {
    throw new Error("The Veterans Day banner should stay off outside November 1 through November 12.");
  }
  if (veteransDayInSeason("November 11")) throw new Error("A banner date has to be YYYY-MM-DD.");

  if (Object.keys(parseVeteransDayPins({})).length !== 0) throw new Error("An empty pin file should mean no pins.");
  for (const value of [{ va: "anchorage-honor-flight" }, { VA: "Not A Slug" }, { VA: 1 }, ["VA"]]) {
    let threw = false;
    try {
      parseVeteransDayPins(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Pins should reject ${JSON.stringify(value)}`);
  }

  const pins = loadVeteransDayPins();
  const published = getPublishedStories();
  const live = getVeteransDayHub();
  const rebuilt = buildVeteransDayHub(published, pins);
  if (live.pinErrors.length || rebuilt.pinErrors.length) {
    throw new Error(`Veterans Day pins: ${[...live.pinErrors, ...rebuilt.pinErrors].join("; ")}`);
  }
  if (live.slots.length !== 51 || live.covered.length + live.gaps.length !== 51) {
    throw new Error("The live hub should cover every state slot exactly once.");
  }
  for (const item of live.slots) {
    const pin = pins[item.state.code];
    if (pin) {
      if (!item.pinned || item.story?.slug !== pin) throw new Error(`Pin for ${item.state.code} did not apply.`);
    } else if (item.pinned) {
      throw new Error(`${item.state.code} is marked pinned without a config entry.`);
    }
    if (!item.story) continue;
    if (!isVeteranStory(item.story)) throw new Error(`${item.story.slug} is on the hub without qualifying.`);
    if (item.story.state !== item.state.code && !item.story.alsoStates.includes(item.state.code)) {
      throw new Error(`${item.story.slug} is filed on ${item.state.code} without a matching state.`);
    }
    if (!item.pinned) {
      const homes = published
        .filter((story) => isVeteranStory(story) && story.state === item.state.code)
        .sort((a, b) => compareStateStories(item.state.code, veteranStoryQuality, a, b));
      if (homes.length && item.story.slug !== homes[0]?.slug) {
        throw new Error(`${item.state.code} should use ${homes[0]?.slug}, not ${item.story.slug}.`);
      }
      if (!homes.length && item.story.state === item.state.code) {
        throw new Error(`${item.state.code} used a home story that does not qualify.`);
      }
    }
  }
  const helpUrls = new Set<string>();
  for (const link of live.help) {
    if (helpUrls.has(link.url)) throw new Error(`Duplicate help link ${link.url}`);
    helpUrls.add(link.url);
    const owner = live.covered.find((item) => item.story?.slug === link.storySlug)?.story;
    if (!owner?.howToHelp.some((item) => item.url === link.url && item.label === link.label)) {
      throw new Error(`Help link ${link.url} is not on ${link.storySlug}.`);
    }
  }
  if (!live.socialStory || !live.covered.some((item) => item.story?.slug === live.socialStory?.slug)) {
    throw new Error("The social image has to be a story that is actually on the hub.");
  }
  if (!live.latest || live.latest !== live.socialStory.date) throw new Error("The hub date should match the social story.");

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(VETERANS_DAY_PATH))) throw new Error("The sitemap should include the Veterans Day hub.");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("VETERANS_DAY_PATH")) throw new Error("IndexNow should ping the Veterans Day hub.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("VeteransDayBanner")) throw new Error("The homepage should mount the Veterans Day banner.");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("VETERANS_DAY_PATH")) throw new Error("The footer should link to the Veterans Day hub.");

  const missing = live.gaps.map((item) => item.state.name);
  console.log(
    missing.length
      ? `Veterans Day: ${live.covered.length} of ${live.slots.length} places covered. Still open: ${missing.join(", ")}`
      : `Veterans Day: all ${live.slots.length} places covered.`,
  );
}

function assertFirstBabies2027() {
  const published = getPublishedStories();
  const base = published.find((story) => story.country === "US" && story.state);
  const worldBase = published.find((story) => story.country !== "US");
  if (!base) throw new Error("Expected a US story to clone for the First Babies of 2027 checks.");
  if (!worldBase) throw new Error("Expected a world story to clone for the First Babies of 2027 checks.");

  function fixture(extra: Partial<Story> & Pick<Story, "slug" | "title" | "dek">): Story {
    return {
      ...base,
      draft: false,
      editorApproved: true,
      country: "US",
      state: "CO",
      alsoStates: [],
      category: "community",
      tags: [FIRST_BABIES_2027_TAG, "neighbors"],
      body: "The hospital shared the first baby of the year after the family agreed to the announcement. The local station named the hospital.",
      kidFriendly: false,
      kidSummary: undefined,
      kidQuestions: undefined,
      featured: false,
      top5: undefined,
      date: "2027-01-01",
      ...extra,
    } as Story;
  }

  const live = getFirstBabies2027Hub();
  if (live.pinErrors.length) throw new Error(`First Babies of 2027 config: ${live.pinErrors.join("; ")}`);
  if (live.stories.length < 5 && live.indexable) {
    throw new Error("The First Babies hub should stay noindex until five qualifying stories exist.");
  }
  if (live.stories.length >= 5 && !live.indexable) {
    throw new Error("The First Babies hub should be indexable once five qualifying stories exist.");
  }
  if (statesCoveredLabel(12) !== "12 of 50 states") {
    throw new Error("The states-covered counter should read like 12 of 50 states.");
  }

  const tooEarly = fixture({
    slug: "co-early-baby",
    title: "A Colorado hospital welcomed a baby on New Year's Eve",
    dek: "The hospital posted the birth after the family agreed.",
    date: "2026-12-31",
  });
  if (isFirstBaby2027Story(tooEarly)) throw new Error("A story dated before January 1 should not qualify.");

  const untagged = fixture({
    slug: "co-untagged-baby",
    title: "A Colorado hospital welcomed its first baby of 2027",
    dek: "The hospital posted the birth after the family agreed.",
    tags: ["neighbors"],
  });
  if (isFirstBaby2027Story(untagged)) throw new Error("A first-baby story without the tag should not qualify.");

  const draft = fixture({
    slug: "co-draft-baby",
    title: "A Colorado hospital welcomed its first baby of 2027",
    dek: "The hospital posted the birth after the family agreed.",
    draft: true,
  });
  if (isFirstBaby2027Story(draft)) throw new Error("A draft first-baby story should not qualify.");

  const filledStories: Story[] = [
    fixture({
      slug: "co-first-baby",
      title: "A Colorado hospital welcomed its first baby of 2027",
      dek: "The hospital posted the birth after the family agreed.",
      state: "CO",
    }),
    fixture({
      slug: "oh-first-baby",
      title: "An Ohio hospital welcomed its first baby of 2027",
      dek: "The hospital posted the birth after the family agreed.",
      state: "OH",
    }),
    fixture({
      slug: "tx-first-baby",
      title: "A Texas hospital welcomed its first baby of 2027",
      dek: "The hospital posted the birth after the family agreed.",
      state: "TX",
    }),
    fixture({
      slug: "ny-first-baby",
      title: "A New York hospital welcomed its first baby of 2027",
      dek: "The hospital posted the birth after the family agreed.",
      state: "NY",
    }),
    {
      ...fixture({
        slug: "ie-first-baby",
        title: "A Dublin hospital welcomed its first baby of 2027",
        dek: "The hospital posted the birth after the family agreed.",
      }),
      ...worldBase,
      slug: "ie-first-baby",
      title: "A Dublin hospital welcomed its first baby of 2027",
      dek: "The hospital posted the birth after the family agreed.",
      draft: false,
      editorApproved: true,
      country: worldBase.country,
      state: undefined,
      alsoStates: [],
      tags: [FIRST_BABIES_2027_TAG, "neighbors"],
      date: "2027-01-02",
      body: "The hospital shared the first baby of the year after the family agreed to the announcement. The local station named the hospital.",
    },
  ];
  const filled = buildFirstBabies2027Hub(filledStories, emptyFirstBabiesEditorConfig());
  if (filled.empty) throw new Error("Five fixture stories should fill the First Babies hub.");
  if (!filled.indexable) throw new Error("Five fixture stories should make the First Babies hub indexable.");
  if (filled.statesCovered !== 4) throw new Error(`The fixture should cover 4 of 50 states, got ${filled.statesCovered}.`);
  if (filled.world.length !== 1 || filled.world[0]?.story.slug !== "ie-first-baby") {
    throw new Error("A non-US fixture story should land in Around the world.");
  }
  if (!filled.slots.find((slot) => slot.state.code === "CO")?.story) {
    throw new Error("The Colorado fixture story should fill that state card.");
  }
  if (filled.slots.length < 51) throw new Error("The state grid should include every state and Washington, D.C.");

  const pinned = buildFirstBabies2027Hub(filledStories, {
    exclude: [],
    states: { OH: "oh-first-baby" },
    world: ["ie-first-baby"],
  });
  if (pinned.pinErrors.length) throw new Error(`A valid first-baby pin should pass: ${pinned.pinErrors.join("; ")}`);
  if (!pinned.slots.find((slot) => slot.state.code === "OH")?.pinned) {
    throw new Error("A state pin should mark the Ohio card as pinned.");
  }

  const empty = buildFirstBabies2027Hub([], emptyFirstBabiesEditorConfig());
  if (!empty.empty || empty.indexable || empty.statesCovered !== 0) {
    throw new Error("An empty First Babies hub should stay empty, noindex, and at 0 of 50 states.");
  }

  parseFirstBabiesEditorConfig({ exclude: [], states: {}, world: [] });
  const config = loadFirstBabiesEditorConfig();
  if (!Array.isArray(config.exclude) || !config.states || !Array.isArray(config.world)) {
    throw new Error("data/first-babies-2027.json should have exclude, states, and world.");
  }

  const street = fixture({
    slug: "co-street-baby",
    title: "A Colorado hospital welcomed its first baby of 2027",
    dek: "The family lives at 123 Main Street in Denver.",
  });
  if (!firstBabyStreetAddress(street)) throw new Error("A street address on a first-baby story should be caught.");
  const clean = fixture({
    slug: "co-clean-baby",
    title: "A Colorado hospital welcomed its first baby of 2027",
    dek: "The hospital posted the birth after the family agreed.",
  });
  if (firstBabyStreetAddress(clean)) throw new Error("A hospital name and city should not look like a street address.");

  for (const story of published) {
    if (!story.tags.includes(FIRST_BABIES_2027_TAG)) continue;
    const hit = firstBabyStreetAddress(story);
    if (hit) throw new Error(`${story.slug}: first-baby-2027 stories must not include a street address (${hit}).`);
  }

  const urls = sitemap().map((entry) => entry.url);
  const inSitemap = urls.some((url) => url.endsWith(FIRST_BABIES_2027_PATH));
  if (live.indexable && !inSitemap) throw new Error("The sitemap should include the First Babies hub once it is indexable.");
  if (!live.indexable && inSitemap) throw new Error("The sitemap should leave the First Babies hub out while it is noindex.");

  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/first-babies-2027/page.tsx"), "utf8");
  for (const needle of [
    "Check back on January 1",
    "/subscribe",
    "FIRST_BABIES_2027_HEADING",
    "listingJsonLd",
    "EmailSignup",
    "siteConfig.editor.name",
    "statesCoveredLabel",
    "Around the world",
  ]) {
    if (!page.includes(needle)) throw new Error(`The First Babies page is missing ${needle}.`);
  }
  if (page.includes("Jane ") || page.includes("By John")) {
    throw new Error("The First Babies byline should not use a personal name.");
  }
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("FIRST_BABIES_2027_PATH")) throw new Error("The footer should link to the First Babies hub.");
  const topic = fs.readFileSync(path.join(process.cwd(), "components/hub-browse.tsx"), "utf8");
  if (!topic.includes("FIRST_BABIES_2027_PATH")) throw new Error("The first-baby topic page should link to the hub.");
  if (CALENDAR_HUBS["first-babies"].path !== FIRST_BABIES_2027_PATH) {
    throw new Error("Calendar first-babies hub drifted.");
  }
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("## First Babies of 2027 hub") || !guide.includes("`first-baby-2027`")) {
    throw new Error("ADDING_STORIES.md should explain the First Babies hub and the first-baby-2027 tag.");
  }
  if (!guide.includes("First name only for the baby") || !guide.includes("home street or address")) {
    throw new Error("ADDING_STORIES.md should include the first-baby privacy rules.");
  }

  console.log(
    live.empty
      ? "First Babies of 2027: empty, waiting for January 1. Fixture filled 4 of 50 states plus one world story."
      : `First Babies of 2027: ${live.stories.length} stories, ${statesCoveredLabel(live.statesCovered)}${live.indexable ? ", indexable" : ", noindex"}.`,
  );
}

function assertFirstRespondersDay() {
  const cardiac = {
    title: "A deputy is home after cardiac arrest",
    dek: "EMS resuscitated him and he was later discharged.",
    body: "No further victims were suspected. Survival after cardiac arrest is uncommon.",
  };
  if (exclusionLabel(cardiac)) throw new Error("Cardiac arrest, discharged, and suspected must stay on the hub.");
  const shooting = {
    title: "Officers shot a suspect after a pursuit",
    dek: "Police shot and killed a suspect after a high-speed chase.",
    body: "The department described the use of force.",
  };
  const blocked = exclusionLabel(shooting);
  if (!blocked) throw new Error("A shooting, pursuit, and suspect story should be excluded.");
  if (!EXCLUSION_RULES.some((rule) => rule.label === blocked)) {
    throw new Error(`Unexpected exclusion label ${blocked}.`);
  }
  const politics = {
    title: "A political rally for a candidate",
    dek: "The election night party filled a station parking lot.",
    body: "Partisan signs lined the sidewalk.",
  };
  if (!exclusionLabel(politics)) throw new Error("A political story should be excluded.");
  if (
    exclusionLabel({
      title: "Firefighters saved a neighbor",
      dek: "The crew pulled her out and she is safe.",
      body: "The rescue was finished before sunrise.",
    })
  ) {
    throw new Error("A rescue should not match the exclusion list.");
  }

  const published = getPublishedStories();
  const base = published.find((story) => story.slug === "dayton-officer-mote");
  if (!base) throw new Error("Expected the Dayton officer story in the archive.");
  const older = {
    ...base,
    slug: "oh-old",
    date: "2026-01-01",
    title: "Firefighters saved a family in Dayton",
    dek: "The crew pulled everyone out of the house before the roof fell.",
    body: "Firefighters saved the family and stayed until everyone was safe.",
    tags: ["first-responders", "firefighters"],
    state: "OH",
    alsoStates: [],
  };
  const newerCamp = {
    ...older,
    slug: "oh-new",
    date: "2026-10-20",
    title: "A firefighter camp opened in Dayton",
    dek: "The department hosted a free training camp for neighbors.",
    body: "The camp was a kindness for people who wanted to learn the work.",
    tags: ["first-responders", "firefighters"],
  };
  const violent = {
    ...older,
    slug: "oh-shooting",
    title: "Officers shot a suspect after a pursuit",
    dek: "Police shot and killed a suspect after a high-speed chase.",
    body: "The use of force was reviewed the next day.",
  };
  const neutral = {
    ...older,
    slug: "oh-budget",
    title: "The department budget was on a meeting agenda",
    dek: "Council members discussed vehicles and radios for the year.",
    body: "The meeting covered equipment costs and staffing charts for next year.",
    tags: ["first-responders"],
  };

  const auto = buildFirstRespondersDayHub([older, newerCamp, neutral], emptyEditorConfig(), 2026);
  const ohio = auto.slots.find((slot) => slot.state.code === "OH");
  if (ohio?.story?.slug !== "oh-old") throw new Error("A rescue should beat a newer camp when both are in the same state.");
  if (auto.stories.some((story) => story.slug === "oh-budget")) throw new Error("A budget story should not auto-fill the hub.");
  if (auto.stories.some((story) => story.slug === "oh-shooting")) throw new Error("A shooting fixture leaked onto the hub.");
  if (!auto.roles.find((role) => role.slug === "fire")?.stories.some((item) => item.story.slug === "oh-old")) {
    throw new Error("The Dayton rescue should land in the firefighter group.");
  }

  const pinnedConfig = emptyEditorConfig();
  pinnedConfig.states = { OH: "oh-new" };
  const pinned = buildFirstRespondersDayHub([older, newerCamp], pinnedConfig, 2027);
  const pinnedOhio = pinned.slots.find((slot) => slot.state.code === "OH");
  if (!pinnedOhio?.pinned || pinnedOhio.story?.slug !== "oh-new") throw new Error("A state pin should replace the automatic pick.");
  if (pinned.year !== 2027) throw new Error("The hub year should follow the year passed in.");

  const rolePin = emptyEditorConfig();
  rolePin.roles.ems = ["oh-old"];
  const moved = buildFirstRespondersDayHub([older], rolePin, 2026);
  if (moved.roles.find((role) => role.slug === "fire")?.stories.some((item) => item.story.slug === "oh-old")) {
    throw new Error("A role pin should take the story out of the automatic group.");
  }
  const emsPin = moved.roles.find((role) => role.slug === "ems")?.stories.find((item) => item.story.slug === "oh-old");
  if (!emsPin?.pinned) throw new Error("A role pin should show in that group and say it is pinned.");

  const blockedPin = emptyEditorConfig();
  blockedPin.states = { OH: "oh-shooting" };
  const blockedHub = buildFirstRespondersDayHub([older, violent], blockedPin, 2026);
  if (!blockedHub.pinErrors.some((error) => error.includes("OH") && error.includes("oh-shooting"))) {
    throw new Error("A pin that fails the content filter should be an error.");
  }
  if (blockedHub.stories.some((story) => story.slug === "oh-shooting")) {
    throw new Error("A rejected pin should not publish the shooting story.");
  }

  const excluded = emptyEditorConfig();
  excluded.exclude = ["oh-old"];
  const hidden = buildFirstRespondersDayHub([older, newerCamp], excluded, 2026);
  if (hidden.stories.some((story) => story.slug === "oh-old")) throw new Error("An editor exclude should remove the story.");
  if (hidden.pinErrors.length) throw new Error(`A real slug on the exclude list should not be an error: ${hidden.pinErrors.join("; ")}`);

  const missingExclude = emptyEditorConfig();
  missingExclude.exclude = ["not-a-real-story"];
  const missing = buildFirstRespondersDayHub([older], missingExclude, 2026);
  if (!missing.pinErrors.some((error) => error.includes("not-a-real-story"))) {
    throw new Error("An exclude slug that is not published should fail.");
  }

  if (!readsAsPositive(older) || !storyQualifies(older, emptyEditorConfig())) {
    throw new Error("The rescue fixture should qualify.");
  }
  if (readsAsPositive(neutral)) throw new Error("A budget agenda should not read as rescue, help, or kindness.");
  if (storyQualifies(violent, emptyEditorConfig())) throw new Error("Keyword exclusion should block a story before ranking.");
  if (!isFirstResponderCandidate(older)) throw new Error("A tagged story should be a candidate.");
  if (isFirstResponderCandidate({ ...older, draft: true, tags: ["first-responders"] })) {
    throw new Error("A draft should not be a candidate.");
  }

  const henefer = published.find((story) => story.slug === "henefer-coach-cpr");
  const mission = published.find((story) => story.slug === "mission-viejo-garage-fire");
  const pittsburgh = published.find((story) => story.slug === "pittsburgh-concord-fire");
  const elko = published.find((story) => story.slug === "elko-midflight-baby");
  const pinkham = published.find((story) => story.slug === "pinkham-glen-ellis-rescue");
  if (!henefer || !mission || !pittsburgh || !elko || !pinkham) throw new Error("Expected first-responder fixtures in the archive.");
  const liveConfig = emptyEditorConfig();
  if (assignedRoles(henefer, liveConfig).includes("dispatch")) {
    throw new Error("A dispatcher named only in the body should not file the story under dispatch.");
  }
  if (assignedRoles(mission, liveConfig).includes("fire")) {
    throw new Error("Firefighters who only arrived after a neighbor's rescue should not take the firefighter group.");
  }
  if (!assignedRoles(pittsburgh, liveConfig).includes("fire")) throw new Error("Pittsburgh should group as firefighters.");
  if (!assignedRoles(base, liveConfig).includes("police")) throw new Error("The Dayton officer story should group as police.");
  if (!assignedRoles(elko, liveConfig).includes("ems")) throw new Error("The Elko flight crew should group as EMS.");
  if (!assignedRoles(pinkham, liveConfig).includes("search-and-rescue")) {
    throw new Error("The Glen Ellis story should group as search and rescue.");
  }

  for (const year of [2025, 2026, 2027]) {
    if (!firstRespondersDayInSeason(`${year}-10-21`) || !firstRespondersDayInSeason(`${year}-10-28`) || !firstRespondersDayInSeason(`${year}-10-29`)) {
      throw new Error(`The banner should show October 21 through 29 in ${year}.`);
    }
    if (firstRespondersDayInSeason(`${year}-10-20`) || firstRespondersDayInSeason(`${year}-10-30`) || firstRespondersDayInSeason(`${year}-11-01`)) {
      throw new Error(`The banner should stay off outside October 21 through 29 in ${year}.`);
    }
  }
  if (firstRespondersDayInSeason("October 28")) throw new Error("A banner date has to be YYYY-MM-DD.");

  const emptyPins = parseFirstRespondersEditorConfig({
    exclude: [],
    states: {},
    roles: { fire: [], police: [], ems: [], dispatch: [], "search-and-rescue": [] },
  });
  if (emptyPins.exclude.length || Object.keys(emptyPins.states).length) throw new Error("An empty config should mean no pins.");
  for (const value of [{ exclude: ["Not A Slug"] }, { states: { Ohio: "dayton-officer-mote" } }, { extra: true }, ["exclude"]]) {
    let threw = false;
    try {
      parseFirstRespondersEditorConfig({ ...emptyEditorConfig(), ...(value as object) });
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Config should reject ${JSON.stringify(value)}`);
  }

  const config = loadFirstRespondersEditorConfig();
  const live = getFirstRespondersDayHub();
  const rebuilt = buildFirstRespondersDayHub(published, config, live.year);
  if (live.pinErrors.length || rebuilt.pinErrors.length) {
    throw new Error(`First Responders Day config: ${[...live.pinErrors, ...rebuilt.pinErrors].join("; ")}`);
  }
  if (live.slots.length !== 51 || live.covered.length + live.gaps.length !== 51) {
    throw new Error("The hub should have one slot for every state and Washington, D.C.");
  }
  if (live.covered.length < 10) throw new Error("The hub should render real archive stories.");
  for (const role of ["fire", "police", "ems", "search-and-rescue"] as const) {
    if (!live.roles.find((item) => item.slug === role)?.stories.length) {
      throw new Error(`The ${role} group should include at least one archive story.`);
    }
  }
  if (!live.roles.some((role) => role.slug === "dispatch")) throw new Error("The dispatcher group should be on the page even when it is empty.");
  for (const story of live.stories) {
    if (exclusionLabel(story)) throw new Error(`${story.slug} is on the hub but matches the content filter.`);
    if (config.exclude.includes(story.slug)) throw new Error(`${story.slug} is excluded and still on the hub.`);
    if (!isFirstResponderCandidate(story)) throw new Error(`${story.slug} is on the hub without a first-responder tag.`);
  }
  if (!live.imageStory || !live.stories.some((story) => story.slug === live.imageStory?.slug)) {
    throw new Error("The social image has to be a story that is actually on the hub.");
  }
  if (live.gaps.some((slot) => slot.story) || live.covered.some((slot) => !slot.story)) {
    throw new Error("Open states and filled states got mixed up.");
  }
  for (const link of THANK_YOU_LINKS) {
    if (link.external && !link.href.startsWith("https://")) throw new Error(`${link.label} should use https.`);
  }
  const hosts = THANK_YOU_LINKS.map((link) => link.href).join(" ");
  if (!hosts.includes("cpr.heart.org") || !hosts.includes("redcrossblood.org") || !hosts.includes("911.gov")) {
    throw new Error("Thanks links should point at the American Heart Association, the Red Cross, and 911.gov.");
  }
  if (!FIRST_RESPONDERS_RESOLUTION_URL.startsWith("https://www.congress.gov/")) {
    throw new Error("The resolution citation should be the congress.gov page.");
  }
  if (CLASSROOM_QUESTIONS.length !== 3) throw new Error("The classroom corner needs 3 discussion questions.");

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(FIRST_RESPONDERS_DAY_PATH))) {
    throw new Error("The sitemap should include the First Responders Day hub.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("FIRST_RESPONDERS_DAY_PATH")) throw new Error("IndexNow should ping the First Responders Day hub.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("FirstRespondersDayBanner")) throw new Error("The homepage should mount the First Responders Day banner.");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("FIRST_RESPONDERS_DAY_PATH")) throw new Error("The footer should link to the First Responders Day hub.");
  const topic = fs.readFileSync(path.join(process.cwd(), "components/hub-browse.tsx"), "utf8");
  if (!topic.includes("FIRST_RESPONDERS_DAY_PATH")) throw new Error("The first-responders topic page should link to the hub.");
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/first-responders-day/page.tsx"), "utf8");
  if (!page.includes("siteConfig.editor.name") || !page.includes("CLASSROOM_QUESTIONS") || !page.includes("THANK_YOU_LINKS")) {
    throw new Error("The hub page should use the masthead byline, classroom questions, and thanks links.");
  }
  if (!page.includes("listingJsonLd") || !page.includes("EmailSignup") || !page.includes("ShareButtons")) {
    throw new Error("The hub page should include schema, a newsletter signup, and share text.");
  }
  if (page.includes("Jane ") || page.includes("By John")) throw new Error("The hub byline should not use a personal name.");

  const missingStates = live.gaps.map((slot) => slot.state.name);
  console.log(
    missingStates.length
      ? `First Responders Day: ${live.covered.length} of ${live.slots.length} places covered. Still open: ${missingStates.join(", ")}`
      : `First Responders Day: all ${live.slots.length} places covered.`,
  );
}

function assertWorldKindnessDay() {
  const published = getPublishedStories();
  const base = published.find((story) => story.country === "US" && story.state);
  if (!base) throw new Error("Expected a US story to clone for the World Kindness Day checks.");

  function fixture(extra: Partial<Story> & Pick<Story, "slug" | "title" | "dek">): Story {
    return {
      ...base,
      draft: false,
      country: "US",
      state: "CO",
      alsoStates: [],
      category: "community",
      tags: ["kindness"],
      body: "Neighbors shared a meal and nobody was asked for money.",
      kidFriendly: false,
      kidSummary: undefined,
      kidQuestions: undefined,
      featured: false,
      top5: undefined,
      date: "2026-06-01",
      ...extra,
    } as Story;
  }

  const calm = fixture({
    slug: "co-calm",
    title: "Neighbors shared a free supper in Denver",
    dek: "A church opened its tables and anyone could sit down.",
  });
  if (kindnessBlockReason(calm)) throw new Error("A supper story should not be blocked.");
  if (!kindnessThemes(calm).includes("neighbors") || !kindnessThemes(calm).includes("community")) {
    throw new Error("A neighbors kindness story should carry those themes.");
  }

  const phone = fixture({
    slug: "co-phone",
    title: "Neighbors brought water to a hiker",
    dek: "He got one message out before his phone died, and neighbors met him with water.",
    tags: ["neighbors", "kindness"],
  });
  if (kindnessBlockReason(phone)) throw new Error("A phone that died should not make the story a tragedy.");

  const quote = fixture({
    slug: "co-quote",
    title: "Eastlake Park reopens with a new playground",
    dek: "One neighbor said it is the first makeover she has seen there.",
    tags: ["playgrounds", "kids", "parks"],
  });
  if (kindnessThemes(quote).length) throw new Error("A quote from one neighbor should not qualify the story.");

  const birth = fixture({
    slug: "fi-pups",
    title: "Six puppies are on a livestream until new homes",
    dek: "Hilkka gave birth on October 10 to two females and four males.",
    tags: ["dogs", "kids"],
    category: "animals",
    country: "FI",
    state: undefined,
  });
  if (kindnessThemes(birth).length) throw new Error("Gave birth is not an act of kindness.");

  const congress = fixture({
    slug: "co-congress",
    title: "A library garden opened for neighbors",
    dek: "Illustrative photo from the Library of Congress.",
    tags: ["community-garden", "neighbors"],
    imageCaption: "Illustrative photo from the Library of Congress.",
  });
  if (kindnessBlockReason(congress)) throw new Error("Library of Congress should not be read as politics.");

  const suspects = fixture({
    slug: "co-suspects",
    title: "Volunteers fostered a litter of guinea pigs",
    dek: "Foster carers took the animals home the same day.",
    body: "She suspects many of the females are pregnant.",
    tags: ["kindness", "volunteers", "animal-rescue"],
  });
  if (kindnessBlockReason(suspects)) throw new Error("The verb suspects should not be read as a crime story.");
  if (!kindnessThemes(suspects).includes("animals")) throw new Error("Fostering animals should count as animal kindness.");

  const shooting = fixture({
    slug: "co-shooting",
    title: "Officers shot a suspect after a pursuit",
    dek: "Police shot and killed a suspect after a high-speed chase.",
    body: "The department described the use of force.",
    tags: ["kindness"],
  });
  if (!kindnessBlockReason(shooting)) throw new Error("A shooting and use-of-force story should be excluded.");

  const politics = fixture({
    slug: "co-politics",
    title: "A political rally collected coats",
    dek: "The election night party filled a station parking lot.",
    tags: ["kindness", "winter-clothes"],
  });
  if (!kindnessBlockReason(politics)) throw new Error("A political story should be excluded.");

  const tragedy = fixture({
    slug: "co-tragedy",
    title: "Neighbors gathered after a teacher died",
    dek: "The town brought meals to the family.",
    tags: ["neighbors", "kindness"],
  });
  if (!kindnessBlockReason(tragedy)) throw new Error("A death in the headline should be excluded.");

  const stranger = fixture({
    slug: "co-stranger",
    title: "A stranger paid for the next table",
    dek: "Pay it forward started at a diner counter.",
    tags: [],
  });
  if (!kindnessThemes(stranger).includes("strangers")) throw new Error("A stranger helping should qualify.");

  const wildlife = fixture({
    slug: "co-hatch",
    title: "Thousands of hatchlings reached the sea",
    dek: "Volunteers released the nests at dawn.",
    tags: ["sea-turtles", "wildlife-conservation", "volunteers"],
    category: "animals",
  });
  if (kindnessThemes(wildlife).length) throw new Error("A hatchling release should stay off the kindness hub.");

  const strong = fixture({
    slug: "co-strong",
    date: "2026-01-01",
    title: "A child gave a stranger the shoes off his feet",
    dek: "Neighbors said the kindness started in a checkout line.",
    tags: ["kindness", "neighbors", "kids"],
    kidFriendly: true,
    kidSummary: "A child gave his shoes to a stranger who needed them, and neighbors helped.",
    kidQuestions: ["What did the child give away?", "Who else helped?"],
  });
  const weak = fixture({
    slug: "co-weak",
    date: "2026-10-20",
    title: "Volunteers picked up litter along a creek",
    dek: "A Saturday cleanup filled a dozen bags.",
    tags: ["cleanups", "volunteers"],
  });
  if (kindnessQuality(strong) <= kindnessQuality(weak)) {
    throw new Error("A stranger-and-kids kindness story should outrank a cleanup.");
  }
  const picked = buildWorldKindnessHub([strong, weak], { exclude: [], states: {}, world: [], kids: [] });
  const colorado = picked.slots.find((slot) => slot.state.code === "CO");
  if (colorado?.story?.slug !== "co-strong") {
    throw new Error(`Colorado should use the stronger kindness story, not ${colorado?.story?.slug}.`);
  }

  const excluded = buildWorldKindnessHub([strong, weak], { exclude: ["co-strong"], states: {}, world: [], kids: [] });
  if (excluded.slots.find((slot) => slot.state.code === "CO")?.story?.slug !== "co-weak") {
    throw new Error("An exclude slug should leave the next kindness story.");
  }
  if (kindnessStoryQualifies(strong, { exclude: ["co-strong"], states: {}, world: [], kids: [] })) {
    throw new Error("An excluded story should not qualify.");
  }

  const blockedPin = buildWorldKindnessHub([shooting, strong], { exclude: [], states: { CO: "co-shooting" }, world: [], kids: [] });
  if (!blockedPin.pinErrors.some((error) => error.includes("co-shooting") && error.includes("content filter"))) {
    throw new Error("A pin should not put a blocked story back on the hub.");
  }
  if (blockedPin.slots.find((slot) => slot.state.code === "CO")?.story?.slug === "co-shooting") {
    throw new Error("The blocked pin should not fill the state.");
  }

  const worldPin = buildWorldKindnessHub([strong], {
    exclude: [],
    states: {},
    world: ["co-strong"],
    kids: [],
  });
  if (!worldPin.pinErrors.some((error) => error.includes("United States"))) {
    throw new Error("A world pin should reject a United States story.");
  }

  const kidPin = buildWorldKindnessHub([weak], { exclude: [], states: {}, world: [], kids: ["co-weak"] });
  if (!kidPin.pinErrors.some((error) => error.includes("kid-friendly"))) {
    throw new Error("A kids pin should reject a story that is not kid-friendly.");
  }

  const missing = buildWorldKindnessHub([], { exclude: ["missing-slug"], states: { CO: "missing-slug" }, world: ["missing-world"], kids: ["missing-kid"] });
  if (missing.pinErrors.length < 4) throw new Error(`Expected pin errors for missing slugs, got ${missing.pinErrors.join(" | ")}`);

  if (Object.keys(parseWorldKindnessEditorConfig({ exclude: [], states: {}, world: [], kids: [] })).length !== 4) {
    throw new Error("An empty editor file should keep the four lists.");
  }
  for (const value of [{ exclude: ["Not A Slug"], states: {}, world: [], kids: [] }, { exclude: [], states: {}, world: ["dup", "dup"], kids: [] }, { extra: true }]) {
    let threw = false;
    try {
      parseWorldKindnessEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`World Kindness config should reject ${JSON.stringify(value)}`);
  }

  if (!worldKindnessDayInSeason("2026-11-06") || !worldKindnessDayInSeason("2026-11-13") || !worldKindnessDayInSeason("2027-11-14")) {
    throw new Error("The World Kindness Day banner should be eligible November 6 through November 14, every year.");
  }
  if (worldKindnessDayInSeason("2026-11-05") || worldKindnessDayInSeason("2026-11-15") || worldKindnessDayInSeason("November 13")) {
    throw new Error("The World Kindness Day banner should stay ineligible outside November 6 through November 14.");
  }
  if (WORLD_KINDNESS_BANNER.timeZone !== "America/Denver" || WORLD_KINDNESS_BANNER.start !== "11-06" || WORLD_KINDNESS_BANNER.end !== "11-14") {
    throw new Error("The kindness banner window should be November 6 through 14, America/Denver.");
  }

  if (THANKS_BANNER_WINDOW.start !== thanksSeason.start || THANKS_BANNER_WINDOW.end !== thanksSeason.end || THANKS_BANNER_WINDOW.enabled !== thanksSeason.banner) {
    throw new Error("The homepage banner copy of the thanks window drifted.");
  }
  if (GIVING_TUESDAY_BANNER_WINDOW.start !== GIVING_TUESDAY_BANNER_START || GIVING_TUESDAY_BANNER_WINDOW.end !== GIVING_TUESDAY_BANNER_END) {
    throw new Error("The homepage banner copy of the Giving Tuesday window drifted.");
  }

  const flags = emptyBannerFlags();
  if (pickHomepageBanner(flags, "2026-11-11") !== null) throw new Error("No banner should show when none are in season.");
  flags.veterans = true;
  if (pickHomepageBanner(flags, "2026-11-03") !== "veterans") throw new Error("A lone banner should show even inside another hub's month.");
  flags["news-break"] = true;
  flags.thanks = true;
  if (pickHomepageBanner(flags, "2026-11-03") !== "news-break") throw new Error("The news break should lead through November 5.");
  flags["world-kindness"] = true;
  if (pickHomepageBanner(flags, "2026-11-06") !== "world-kindness") throw new Error("World Kindness Day should lead on November 6.");
  if (pickHomepageBanner(flags, "2026-11-10") !== "world-kindness") throw new Error("World Kindness Day should lead on November 10.");
  if (pickHomepageBanner(flags, "2026-11-11") !== "veterans") throw new Error("Veterans Day should take November 11.");
  if (pickHomepageBanner(flags, "2026-11-12") !== "world-kindness") throw new Error("World Kindness Day should return on November 12.");
  flags["news-break"] = false;
  flags.veterans = false;
  flags["world-kindness"] = false;
  flags["giving-tuesday"] = true;
  if (pickHomepageBanner(flags, "2026-11-24") !== "giving-tuesday") throw new Error("Giving Tuesday should lead over Thanksgiving.");
  flags["table-talk"] = true;
  if (pickHomepageBanner(flags, "2026-11-24") !== "giving-tuesday") throw new Error("Giving Tuesday should lead over Table Talk.");
  flags["giving-tuesday"] = false;
  if (pickHomepageBanner(flags, "2026-11-18") !== "table-talk") throw new Error("Table Talk should lead over 50 States of Thanks.");
  flags.thanks = false;
  if (pickHomepageBanner(flags, "2026-11-18") !== "table-talk") throw new Error("A lone Table Talk banner should show.");
  flags["table-talk"] = false;

  const bannerCases: [string, string | null][] = [
    ["2026-10-25T19:00:00Z", "first-responders"],
    ["2026-10-30T19:00:00Z", null],
    ["2026-10-31T19:00:00Z", "news-break"],
    ["2026-11-05T19:00:00Z", "news-break"],
    ["2026-11-06T06:30:00Z", "news-break"],
    ["2026-11-06T07:30:00Z", "world-kindness"],
    ["2026-11-10T19:00:00Z", "world-kindness"],
    ["2026-11-11T19:00:00Z", "veterans"],
    ["2026-11-12T19:00:00Z", "world-kindness"],
    ["2026-11-14T19:00:00Z", "world-kindness"],
    ["2026-11-15T19:00:00Z", "thanks"],
    ["2026-11-16T06:30:00Z", "thanks"],
    ["2026-11-16T07:30:00Z", "table-talk"],
    ["2026-11-23T19:00:00Z", "table-talk"],
    ["2026-11-24T19:00:00Z", "giving-tuesday"],
    ["2026-11-27T19:00:00Z", "giving-tuesday"],
    ["2026-12-02T19:00:00Z", "giving-tuesday"],
    ["2026-12-03T19:00:00Z", null],
    ["2026-12-18T06:30:00Z", null],
    ["2026-12-18T07:30:00Z", "solstice"],
    ["2026-12-21T19:00:00Z", "solstice"],
    ["2026-12-24T06:30:00Z", "solstice"],
    ["2026-12-24T07:30:00Z", null],
  ];
  for (const [iso, expected] of bannerCases) {
    const actual = activeHomepageBanner(new Date(iso));
    if (actual !== expected) throw new Error(`Homepage banner at ${iso}: expected ${expected}, got ${actual}.`);
  }
  for (let cursor = Date.UTC(2026, 9, 1); cursor <= Date.UTC(2026, 11, 31); cursor += 86_400_000) {
    const now = new Date(cursor + 19 * 60 * 60 * 1000);
    const picked = activeHomepageBanner(now);
    if (!picked) continue;
    const ny = editionDay(now);
    const inSeason =
      (picked === "new-year" && newYearBannerVisible(now)) ||
      (picked === "news-break" && isNewsBreakBannerActive(now)) ||
      (picked === "veterans" && veteransDayInSeason(ny)) ||
      (picked === "world-kindness" && worldKindnessDayInSeason(mountainDay(now))) ||
      (picked === "thanks" && thanksBannerVisible(now)) ||
      (picked === "giving-tuesday" && isGivingTuesdaySeason(ny)) ||
      (picked === "table-talk" && tableTalkBannerVisible(now)) ||
      (picked === "first-responders" && ny.slice(5) >= "10-21" && ny.slice(5) <= "10-29") ||
      (picked === "solstice" && solsticeBannerVisible(now));
    if (!inSeason) throw new Error(`${picked} was chosen on ${ny} outside its season.`);
  }

  if (KINDNESS_ACTS.length !== 13) throw new Error("World Kindness Day needs 13 free acts.");
  const actTitles = new Set<string>();
  for (const act of KINDNESS_ACTS) {
    if (act.title.length < 8 || act.detail.length < 40) throw new Error(`Act “${act.title}” is too short.`);
    if (actTitles.has(act.title)) throw new Error(`Duplicate act ${act.title}`);
    actTitles.add(act.title);
    if (/@|https?:/i.test(`${act.title} ${act.detail}`)) throw new Error(`Act “${act.title}” should not add a link or an email.`);
  }
  if (KINDNESS_CLASSROOM_QUESTIONS.length !== 3) throw new Error("The classroom corner needs 3 discussion questions.");
  if (WORLD_KINDNESS_SHARE.length > 200) throw new Error("The share text should stay short enough to post.");
  if (WORLD_KINDNESS_CALENDAR_PATH !== calendarObservancePath("world-kindness-day")) {
    throw new Error("The hub should link the World Kindness Day page on the calendar.");
  }
  const relatedHrefs = RELATED_HUBS.map((item) => item.href);
  for (const href of [WORLD_KINDNESS_CALENDAR_PATH, KINDNESS_INDEX_PATH, "/good-neighbor", "/50-states-of-thanks", "/giving-tuesday"]) {
    if (!relatedHrefs.includes(href)) throw new Error(`Related hubs should include ${href}.`);
  }

  const config = loadWorldKindnessEditorConfig();
  const live = getWorldKindnessDayHub();
  const rebuilt = buildWorldKindnessHub(published, config);
  if (live.pinErrors.length || rebuilt.pinErrors.length) {
    throw new Error(`World Kindness Day config: ${[...live.pinErrors, ...rebuilt.pinErrors].join("; ")}`);
  }
  if (live.slots.length !== 51 || live.covered.length + live.gaps.length !== 51) {
    throw new Error("The hub should have one slot for every state and Washington, D.C.");
  }
  if (live.stories.length < 8) throw new Error("The hub should render real archive stories.");
  const countries = new Set<string>();
  for (const item of live.world) {
    if (item.story.country === "US") throw new Error(`${item.story.slug} is a US story in the world section.`);
    if (countries.has(item.story.country)) throw new Error(`${item.story.country} appears twice in the world section.`);
    countries.add(item.story.country);
  }
  for (const item of live.kids) {
    if (!item.story.kidFriendly || !item.story.kidSummary) {
      throw new Error(`${item.story.slug} is in the kids section without a read-aloud summary.`);
    }
  }
  for (const story of live.stories) {
    if (kindnessBlockReason(story)) throw new Error(`${story.slug} is on the hub but matches the content filter.`);
    if (config.exclude.includes(story.slug)) throw new Error(`${story.slug} is excluded and still on the hub.`);
    if (!kindnessStoryQualifies(story, config)) throw new Error(`${story.slug} is on the hub without qualifying.`);
  }
  if (!live.imageStory || !live.stories.some((story) => story.slug === live.imageStory?.slug)) {
    throw new Error("The social image has to be a story that is actually on the hub.");
  }
  for (const slot of live.covered) {
    if (!slot.story) continue;
    if (slot.story.state !== slot.state.code && !slot.story.alsoStates.includes(slot.state.code)) {
      throw new Error(`${slot.story.slug} is filed on ${slot.state.code} without a matching state.`);
    }
  }

  const schema = worldKindnessJsonLd(live);
  const node = schema["@graph"][0] as { "@type": string[] };
  if (!node["@type"].includes("Article") || !node["@type"].includes("CollectionPage")) {
    throw new Error("World Kindness Day schema should be an Article and a CollectionPage.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(WORLD_KINDNESS_PATH))) {
    throw new Error("The sitemap should include the World Kindness Day hub.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("WORLD_KINDNESS_PATH")) throw new Error("IndexNow should ping the World Kindness Day hub.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("WorldKindnessDayBanner")) throw new Error("The homepage should mount the World Kindness Day banner.");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("WORLD_KINDNESS_PATH")) throw new Error("The footer should link to the World Kindness Day hub.");
  const topic = fs.readFileSync(path.join(process.cwd(), "components/hub-browse.tsx"), "utf8");
  if (!topic.includes("WORLD_KINDNESS_PATH")) throw new Error("The kindness topic page should link to the hub.");
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/world-kindness-day/page.tsx"), "utf8");
  for (const heading of ["Kindness around the world", "Kindness in all 50 states", "Kids being kind", "13 free acts of kindness for Nov 13"]) {
    if (!page.includes(heading)) throw new Error(`The hub page is missing “${heading}”.`);
  }
  if (!page.includes("siteConfig.editor.name") || !page.includes("EmailSignup") || !page.includes("ShareButtons") || !page.includes("worldKindnessJsonLd")) {
    throw new Error("The hub page should use the masthead byline, schema, a newsletter signup, and share text.");
  }
  if (!page.includes("WORLD_KINDNESS_CALENDAR_PATH")) {
    throw new Error("The hub page should link /calendar/world-kindness-day.");
  }
  if (page.includes("Jane ") || page.includes("By John")) {
    throw new Error("The hub page should use the public masthead, not a personal name.");
  }
  for (const file of [
    "components/new-year-banner.tsx",
    "components/news-break-banner.tsx",
    "components/thanks-banner.tsx",
    "components/giving-tuesday-banner.tsx",
    "components/veterans-day-banner.tsx",
    "components/first-responders-day-banner.tsx",
    "components/world-kindness-day-banner.tsx",
    "components/table-talk-banner.tsx",
    "components/solstice-banner.tsx",
  ]) {
    const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!source.includes("activeHomepageBanner")) throw new Error(`${file} should use the single homepage banner.`);
  }

  const open = live.gaps.map((slot) => slot.state.name);
  console.log(
    open.length
      ? `World Kindness Day: ${live.covered.length} of ${live.slots.length} places covered. Still open: ${open.join(", ")}`
      : `World Kindness Day: all ${live.slots.length} places covered. World stories: ${live.world.length}. Kids stories: ${live.kids.length}.`,
  );
}

function photoStory(
  partial: Partial<PhotoReuseStory> & Pick<PhotoReuseStory, "slug" | "date" | "imageCreditUrl">,
): PhotoReuseStory {
  return {
    image: `/images/stories/${partial.slug}.webp`,
    ...partial,
  };
}

function assertPhotoReuseRules() {
  const credit = "https://commons.wikimedia.org/wiki/File:Red_Panda.jpg";
  const within = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-02", imageCreditUrl: credit }),
    photoStory({ slug: "older", date: "2026-11-20", imageCreditUrl: credit }),
  ]);
  if (
    within.length !== 1 ||
    within[0].slug !== "newer" ||
    within[0].otherSlug !== "older" ||
    !within[0].message.includes(credit) ||
    !within[0].message.includes("Find a different, story-specific photo") ||
    !within[0].message.includes("ADDING_STORIES.md")
  ) {
    throw new Error("Reuse inside 90 days should fail and name both slugs, the credit URL, and a different photo.");
  }

  const reason = "Follow-up on the same named red panda.";
  const excused = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-02", imageCreditUrl: credit, imageReuseReason: reason }),
    photoStory({ slug: "older", date: "2026-11-20", imageCreditUrl: credit }),
  ]);
  if (excused.length) throw new Error("imageReuseReason should allow a real reuse.");
  const half = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-05", imageCreditUrl: credit, imageReuseReason: reason }),
    photoStory({ slug: "also-new", date: "2026-12-04", imageCreditUrl: credit }),
  ]);
  if (half.length !== 1 || half[0].slug !== "also-new" || half[0].otherSlug !== "newer") {
    throw new Error("imageReuseReason only excuses the story that sets it.");
  }
  const shortReason = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-02", imageCreditUrl: credit, imageReuseReason: "too short" }),
    photoStory({ slug: "older", date: "2026-11-20", imageCreditUrl: credit }),
  ]);
  if (shortReason.length !== 1) throw new Error("A short imageReuseReason should not excuse a reuse.");

  const legacy = photoReuseViolations([
    photoStory({ slug: "left", date: "2026-11-28", imageCreditUrl: credit }),
    photoStory({ slug: "right", date: "2026-11-26", imageCreditUrl: credit }),
  ]);
  if (legacy.length) throw new Error("Stories before ENFORCE_FROM should not fail.");
  const mixed = photoReuseViolations([
    photoStory({ slug: "legacy", date: "2026-11-30", imageCreditUrl: credit }),
    photoStory({ slug: "enforced", date: ENFORCE_FROM, imageCreditUrl: credit }),
  ]);
  if (mixed.length !== 1 || mixed[0].slug !== "enforced" || mixed[0].otherSlug !== "legacy") {
    throw new Error("A story on ENFORCE_FROM should fail against a recent photo. The older story stays grandfathered.");
  }

  const stale = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-01", imageCreditUrl: credit }),
    photoStory({ slug: "ancient", date: "2026-08-01", imageCreditUrl: credit }),
  ]);
  if (stale.length) throw new Error("Reuse older than 90 days should pass.");
  const onTheLine = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-01", imageCreditUrl: credit }),
    photoStory({ slug: "edge", date: "2026-09-02", imageCreditUrl: credit }),
  ]);
  if (onTheLine.length !== 1 || onTheLine[0].otherSlug !== "edge") {
    throw new Error("A photo from exactly 90 days earlier should fail.");
  }
  const pastTheLine = photoReuseViolations([
    photoStory({ slug: "newer", date: "2026-12-01", imageCreditUrl: credit }),
    photoStory({ slug: "past", date: "2026-09-01", imageCreditUrl: credit }),
  ]);
  if (pastTheLine.length) throw new Error("A photo from 91 days earlier should pass.");
  const later = photoReuseViolations([
    photoStory({ slug: "early", date: "2026-12-01", imageCreditUrl: credit }),
    photoStory({ slug: "much-later", date: "2027-06-01", imageCreditUrl: credit }),
  ]);
  if (later.length !== 1 || later[0].slug !== "early" || later[0].otherSlug !== "much-later") {
    throw new Error("A later story should fail the earlier one even when it is more than 90 days ahead.");
  }

  const variants = [
    "https://commons.wikimedia.org/wiki/File:Red_Panda.jpg",
    "https://commons.wikimedia.org/wiki/File:Red%20Panda.jpg",
    "https://commons.wikimedia.org/wiki/File:red panda.jpg?download",
    "https://commons.wikimedia.org/wiki/File%3ARed_Panda.jpg#file",
  ];
  const keys = new Set(variants.map((url) => normalizeImageCreditUrl(url)));
  if (keys.size !== 1) {
    throw new Error(`URL-encoding variants should be one photo. Got ${[...keys].join(" | ")}`);
  }
  const galapagos = [
    "https://commons.wikimedia.org/wiki/File:Green%20Sea%20Turtle%20Swimming%20in%20the%20Gal%C3%A1pagos.jpg",
    "https://commons.wikimedia.org/wiki/File:Green_Sea_Turtle_Swimming_in_the_Galápagos.jpg",
  ];
  if (normalizeImageCreditUrl(galapagos[0]) !== normalizeImageCreditUrl(galapagos[1])) {
    throw new Error("A percent-encoded accent and the same character should be one photo.");
  }
  const encoded = photoReuseViolations([
    photoStory({ slug: "encoded", date: "2026-12-02", imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Red%20Panda.jpg" }),
    photoStory({
      slug: "underscores",
      date: "2026-12-01",
      imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Red_Panda.jpg?oldid=1",
    }),
  ]);
  if (
    encoded.length !== 2 ||
    !encoded.some((item) => item.slug === "encoded" && item.otherSlug === "underscores" && item.message.includes("Red%20Panda.jpg"))
  ) {
    throw new Error("URL-encoding variants should be treated as the same photo.");
  }

  const distinct = photoReuseViolations([
    photoStory({ slug: "one", date: "2026-12-02", imageCreditUrl: credit }),
    photoStory({ slug: "two", date: "2026-12-02", imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Other_animal.jpg" }),
  ]);
  if (distinct.length) throw new Error("Different photos should not be treated as a reuse.");

  const hashes = new Map<string, string>([
    ["/images/stories/alpha.webp", "same-hash"],
    ["/images/stories/beta.webp", "same-hash"],
    ["/images/stories/gamma.webp", "other-hash"],
  ]);
  const bytes = photoReuseViolations(
    [
      photoStory({
        slug: "alpha",
        date: "2026-12-03",
        image: "/images/stories/alpha.webp",
        imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Alpha.jpg",
      }),
      photoStory({
        slug: "beta",
        date: "2026-12-03",
        image: "/images/stories/beta.webp",
        imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Beta.jpg",
      }),
      photoStory({
        slug: "gamma",
        date: "2026-12-03",
        image: "/images/stories/gamma.webp",
        imageCreditUrl: "https://commons.wikimedia.org/wiki/File:Gamma.jpg",
      }),
    ],
    { imageHashes: hashes },
  );
  if (bytes.length !== 2 || !bytes.every((item) => item.message.includes("byte-identical"))) {
    throw new Error("Byte-identical images should fail only the stories that share a file.");
  }

  const tooShort = storySchema.safeParse(minimalStory({ state: "OH", imageReuseReason: "Named animal o" }));
  if (tooShort.success) throw new Error("imageReuseReason shorter than 15 characters should fail.");
  const blank = storySchema.safeParse(minimalStory({ state: "OH", imageReuseReason: "               " }));
  if (blank.success) throw new Error("A blank imageReuseReason should fail.");
  const accepted = storySchema.safeParse(minimalStory({ state: "OH", imageReuseReason: "  Named animal ok  " }));
  if (!accepted.success || accepted.data.imageReuseReason !== "Named animal ok") {
    throw new Error("A 15-character imageReuseReason should pass and be trimmed.");
  }
  const omitted = storySchema.safeParse(minimalStory({ state: "OH" }));
  if (!omitted.success || omitted.data.imageReuseReason !== undefined) {
    throw new Error("imageReuseReason should stay optional.");
  }
}

function assertFreshPhotos(stories: Story[]) {
  assertPhotoReuseRules();
  const hashes = hashStoryImages(stories, path.join(process.cwd(), "public"));
  const violations = photoReuseViolations(stories, { imageHashes: hashes });
  if (violations.length) {
    throw new Error(`Photo reuse:\n- ${violations.map((item) => item.message).join("\n- ")}`);
  }
  console.log(
    `Fresh photos: a story dated ${ENFORCE_FROM} or later cannot reuse a photo from the previous ${REUSE_WINDOW_DAYS} days.`,
  );
}

function assertImageVariants() {
  const versioned = "/images/stories/pony-v2.webp";
  if (storyThumbPath(versioned) !== "/images/stories/pony-v2-sm.webp") {
    throw new Error("Thumbnail path dropped the version stem.");
  }
  if (largeJpegPath(versioned) !== "/images/stories/pony-v2-1600.jpg") {
    throw new Error("Large JPEG path dropped the version stem.");
  }
  if (storyThumbPath("/images/stories/pony.webp") !== "/images/stories/pony-sm.webp") {
    throw new Error("Unversioned thumbnail path changed.");
  }
}

function sampleStory(extra: Partial<NewsBreakStory> = {}): NewsBreakStory {
  return {
    slug: "sample",
    title: "Neighbors planted a library garden",
    dek: "A short verified summary with enough words to stand as a sentence.",
    body: "Volunteers filled the beds and left the gate open for anyone who wanted tomatoes.",
    tags: [],
    sourceName: "A local paper",
    ...extra,
  };
}

function assertNewsBreak() {
  const election = heavyNewsReason(sampleStory({ title: "A town election ends tonight", dek: "Voters chose a new council in a quiet count." }));
  if (!election || !/election/i.test(election)) throw new Error("An election story should be filtered off the news break.");
  if (!isHeavyNews(sampleStory({ body: "Witnesses described a shooting on the block before help arrived." }))) {
    throw new Error("A shooting story should be filtered off the news break.");
  }
  if (!isHeavyNews(sampleStory({ body: "The department reviewed a use of force from the weekend call." }))) {
    throw new Error("A use-of-force story should be filtered off the news break.");
  }
  if (!isHeavyNews(sampleStory({ tags: ["election"] }))) throw new Error("An election tag should be filtered.");
  if (!isHeavyNews(sampleStory({ tags: ["use-of-force"] }))) throw new Error("A use-of-force tag should be filtered.");
  if (!isHeavyNews(sampleStory({ body: "Congress passed a measure the town had asked for." }))) {
    throw new Error("A Congress story should be filtered when it is not a street address.");
  }
  if (!isHeavyNews(sampleStory({ body: "She spoke at a congressional hearing about the park." }))) {
    throw new Error("A congressional story should be filtered.");
  }
  if (!isHeavyNews(sampleStory({ dek: "The contest counted nearly a third of all ballots." }))) {
    throw new Error("The word ballot should be filtered.");
  }

  const kept = [
    sampleStory({ body: "The shaded vines grew longer shoots than the vines in full sun." }),
    sampleStory({ dek: "It replaces a daily basal shot with one a week." }),
    sampleStory({ body: "The library board president said the greenhouse is open during library hours." }),
    sampleStory({ body: "The town inaugurated a seed cabinet anyone can use." }),
    sampleStory({ body: "Grauer's gorillas live only in the eastern Democratic Republic of the Congo." }),
    sampleStory({
      sourceName: "Times Republican",
      body: "The Times Republican reported that the library greenhouse is growing tomatoes.",
    }),
    sampleStory({
      sourceName: "Arkansas Democrat-Gazette",
      body: "The Arkansas Democrat-Gazette reported that the trail is open.",
    }),
    sampleStory({
      sourceName: "The Cynthiana Democrat",
      body: "The Cynthiana Democrat reported the welcome-home crowd.",
    }),
    sampleStory({ tags: ["police"] }),
    sampleStory({ body: "The playground opened at 1310 Old Congress Ave. in West Palm Beach." }),
    sampleStory({ imageCaption: "Illustrative photo from the Library of Congress." }),
  ];
  const falsePositive = kept.find((story) => isHeavyNews(story));
  if (falsePositive) {
    throw new Error(`News break filter rejected a calm story: ${heavyNewsReason(falsePositive)}`);
  }

  const line = quickReadLine(
    "When the driver could not catch her breath, a fifth grader called her dad. He boarded the bus and called for help.",
  );
  if (line !== "When the driver could not catch her breath, a fifth grader called her dad.") {
    throw new Error(`Quick-read line split in the wrong place: ${line}`);
  }
  if (quickReadLine("U.S. Fish and Wildlife opened a short refuge trail for visitors this month.") !== "U.S. Fish and Wildlife opened a short refuge trail for visitors this month.") {
    throw new Error("A short first fragment should keep the whole dek.");
  }

  if (newsBreakBanner.start !== "2026-10-31" || newsBreakBanner.end !== "2026-11-06") {
    throw new Error("News break banner window should be 2026-10-31 through 2026-11-06.");
  }
  if (newsBreakBanner.timeZone !== "America/New_York") {
    throw new Error("News break banner should use the edition time zone.");
  }
  const windowCases: [string, boolean][] = [
    ["2026-10-30T23:30:00-04:00", false],
    ["2026-10-31T00:30:00-04:00", true],
    ["2026-10-31T03:30:00.000Z", false],
    ["2026-11-03T15:00:00.000Z", true],
    ["2026-11-07T03:30:00.000Z", true],
    ["2026-11-07T05:00:00.000Z", false],
  ];
  for (const [iso, expected] of windowCases) {
    const actual = isNewsBreakBannerActive(new Date(iso));
    if (actual !== expected) throw new Error(`Banner window for ${iso}: expected ${expected}, got ${actual}.`);
  }

  const banned = /\b(elections?|midterms?|ballots?|democrats?|republicans?|shootings?|congress|senators?)\b/i;
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/news-break/page.tsx"), "utf8");
  const banner = fs.readFileSync(path.join(process.cwd(), "components/news-break-banner.tsx"), "utf8");
  const hubs = newsBreakHubs();
  const copy = [page, banner, NEWS_BREAK_TITLE, NEWS_BREAK_DESCRIPTION, newsBreakBanner.label, ...hubs.map((hub) => `${hub.title} ${hub.text} ${hub.cta}`)].join("\n");
  const bannedHit = copy.match(banned);
  if (bannedHit) throw new Error(`News break copy contains “${bannedHit[0]}”.`);
  if (!page.includes('id="daily-email"') && !page.includes("id=\"daily-email\"")) {
    throw new Error("News break page should use the existing email signup.");
  }
  if (!page.includes("max-image-preview")) throw new Error("News break metadata should allow a large image preview.");

  const required = ["/kids", "/week", "/local", "/help", "/explainers", "/quiz", "/kindness-challenge", "/on-this-day", "/morning-announcements", "/heroes", "/classroom", "/es/buenas-noticias"];
  const allowed = new Set([...required, "/topic/kindness"]);
  for (const hub of hubs) {
    if (!allowed.has(hub.href)) throw new Error(`News break linked a hub that was not confirmed: ${hub.href}`);
  }
  for (const href of required) {
    if (!hubs.some((hub) => hub.href === href)) throw new Error(`News break is missing ${href}.`);
  }
  if (!getHubIndex().byPath.has("/topic/kindness") || !hubs.some((hub) => hub.href === "/topic/kindness")) {
    throw new Error("News break should link the kindness topic that already exists.");
  }

  const schema = newsBreakJsonLd({
    name: NEWS_BREAK_TITLE,
    description: NEWS_BREAK_DESCRIPTION,
    path: newsBreakBanner.path,
    stories: [{ slug: "sample", title: "Neighbors planted a library garden" }],
  });
  const node = schema["@graph"][0] as { "@type": string[] };
  if (!node["@type"].includes("WebPage") || !node["@type"].includes("CollectionPage")) {
    throw new Error("News break schema should be a WebPage and a CollectionPage.");
  }

  const sitemap = fs.readFileSync(path.join(process.cwd(), "app/sitemap.ts"), "utf8");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!sitemap.includes("newsBreakBanner.path")) throw new Error("Sitemap is missing the news break page.");
  if (!footer.includes("newsBreakBanner.path")) throw new Error("Footer is missing the news break link.");

  const published = getPublishedStories();
  const top = newsBreakTop(published);
  if (top.length < 5) throw new Error("News break should fill five stories from the current archive.");
  if (top.some((story) => isHeavyNews(story))) throw new Error("News break top included a filtered story.");
  const featured = published.find((story) => story.featured && !isHeavyNews(story));
  if (featured && top[0]?.slug !== featured.slug) throw new Error("The story of the day should lead the news break.");
  const ranks = top.slice(1).flatMap((story) => (story.top5 ? [story.top5] : []));
  for (let index = 1; index < ranks.length; index += 1) {
    if (ranks[index]! < ranks[index - 1]!) throw new Error("Ranked stories after the lead should stay in order.");
  }
  const quick = newsBreakQuickRead(published, top.map((story) => story.slug));
  const topSlugs = new Set(top.map((story) => story.slug));
  if (!quick.length || quick.some((story) => topSlugs.has(story.slug) || isHeavyNews(story))) {
    throw new Error("The 60-second list should be calm stories that are not already in the five.");
  }

  const keep = [
    "cedar-rapids-bus-hero",
    "albion-library-greenhouse",
    "tshiaberimu-gorilla-birth",
    "little-rock-south-lake-trails",
    "fayetteville-immerse-arkansas",
    "cynthiana-honor-flight",
    "laterza-agrivoltaic-grapes",
    "silver-spring-awiqli",
    "west-palm-addys-playground",
  ];
  for (const slug of keep) {
    const story = published.find((item) => item.slug === slug);
    if (story && isHeavyNews(story)) throw new Error(`${slug} should stay on the news break page.`);
  }
  const ginkgo = published.find((story) => story.slug === "geelong-ginkgo-tree");
  if (ginkgo && !isHeavyNews(ginkgo)) {
    throw new Error("The Geelong tree story uses ballots and should stay off this page.");
  }
  const policeHeavy = published.filter((story) => story.tags.includes("police") && isHeavyNews(story));
  if (policeHeavy.length) {
    throw new Error(`A police tag alone should not exclude stories: ${policeHeavy.map((story) => story.slug).join(", ")}`);
  }
  const excluded = published.filter((story) => isHeavyNews(story));
  console.log(`News break filter excluded ${excluded.length}: ${excluded.map((story) => `${story.slug} (${heavyNewsReason(story)})`).join(", ") || "none"}.`);
}

function assertSpanishEditions() {
  const expectedNote = `Resúmenes traducidos del inglés por el equipo de ${siteConfig.name}. Las fuentes originales están en inglés.`;
  if (SPANISH_TRANSLATION_NOTE !== expectedNote) {
    throw new Error("The Spanish translation note should name the publication, not a person.");
  }
  if (formatSpanishWeekRange("2026-10-05", "2026-10-11") !== "del 5 al 11 de octubre de 2026") {
    throw new Error("A Spanish week inside October should read del 5 al 11 de octubre de 2026.");
  }
  if (formatSpanishWeekRange("2026-10-26", "2026-11-01") !== "del 26 de octubre al 1 de noviembre de 2026") {
    throw new Error("A Spanish week across months should name both months.");
  }
  const ranked = suggestSpanishStories([
    sampleWeekStory({ slug: "marked", date: "2026-10-29", featured: true }),
    sampleWeekStory({ slug: "kid", date: "2026-10-28", kidFriendly: true }),
    sampleWeekStory({ slug: "ranked", date: "2026-10-29", top5: 1 }),
  ]);
  if (ranked.map((story) => story.slug).join(",") !== "kid,marked,ranked") {
    throw new Error(`Kid-friendly stories should lead Spanish suggestions. Got ${ranked.map((story) => story.slug).join(",")}.`);
  }
  const languages = editionLanguageAlternates("2026-10-05");
  if (languages.en !== "/week/2026-10-05" || languages.es !== "/es/buenas-noticias/2026-10-05" || languages["x-default"] !== "/week/2026-10-05") {
    throw new Error("A Spanish edition should alternate with that Monday's English week.");
  }
  const indexLanguages = weekIndexLanguageAlternates();
  if (indexLanguages.en !== "/week" || indexLanguages.es !== "/es/buenas-noticias" || indexLanguages["x-default"] !== "/week") {
    throw new Error("The Spanish index should alternate with /week.");
  }

  const editions = loadSpanishEditions();
  if (editions.length < 4) throw new Error(`Expected at least 4 Spanish editions. Got ${editions.length}.`);
  for (const start of ["2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26"]) {
    if (!editions.some((edition) => edition.start === start)) throw new Error(`Missing seeded Spanish edition ${start}.`);
  }
  const current = weekStart(mountainDay());
  for (const edition of editions) {
    if (edition.stories.length !== 5) throw new Error(`${edition.path} should have 5 stories.`);
    if (edition.inProgress !== (edition.start === current)) throw new Error(`${edition.path} has the wrong hasta ahora flag.`);
    if (edition.englishPath !== `/week/${edition.start}`) throw new Error(`${edition.path} should point at the English week.`);
    for (const story of edition.stories) {
      if (!story.sourceName || !story.sourceUrl.startsWith("https://")) throw new Error(`${story.slug} is missing its original source.`);
      if (!story.place.includes(",")) throw new Error(`${story.slug} should show a city and a state or country.`);
    }
  }
  const ottawa = editions.find((edition) => edition.start === "2026-10-05")?.stories.find((story) => story.slug === "ottawa-book-brigade");
  if (ottawa?.place !== "Ottawa, Canadá" || ottawa.sourceName !== "CBC News") {
    throw new Error(`Ottawa should keep the city, the Spanish country, and the original source. Got ${ottawa?.place} / ${ottawa?.sourceName}.`);
  }
  const bison = editions.find((edition) => edition.start === "2026-10-26")?.stories.find((story) => story.slug === "pine-ridge-bison-release");
  if (bison?.place !== "Porcupine, Dakota del Sur") throw new Error(`Pine Ridge should read Porcupine, Dakota del Sur. Got ${bison?.place}.`);
  const open = editions.find((edition) => edition.start === "2026-10-26");
  if (current === "2026-10-26" && !open?.title.startsWith("Las 5 buenas noticias, hasta ahora:")) {
    throw new Error("The open Spanish week should say hasta ahora.");
  }

  const feed = renderSpanishRss(editions);
  if (!feed.includes("<language>es</language>")) throw new Error("The Spanish feed language should be es.");
  if (!feed.includes(SPANISH_TRANSLATION_NOTE)) throw new Error("The Spanish feed should include the translation note.");
  if (feed.includes(siteConfig.editor.name)) throw new Error("The Spanish feed should not name an editor.");
  const dates = [...feed.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)].map((match) => match[1]);
  if (new Set(dates).size !== dates.length) throw new Error("Spanish RSS pubDates must be unique.");
  for (const edition of editions) {
    if (!feed.includes(`/es/buenas-noticias/${edition.start}`)) throw new Error(`Spanish RSS is missing ${edition.path}.`);
  }
  if (renderWeekRss().includes("/es/buenas-noticias")) throw new Error("The English week feed should not list Spanish editions.");
  console.log(`Spanish editions: ${editions.map((edition) => edition.start).join(", ")}.`);
}

function assertKindnessChallenges() {
  assertKindnessHelpers();
  const challenges = getKindnessChallenges();
  if (challenges.length < 10) throw new Error("The kindness series should cover at least 10 weeks.");
  const current = weekStart(mountainDay());
  if (current >= launchWeekStart()) {
    const live = challenges.find((item) => item.week === current);
    if (!live) throw new Error("This week's kindness challenge should be on the site.");
  }
  const slugs = new Set<string>();
  for (const item of challenges) {
    if (!item.story.kidFriendly) throw new Error(`${item.path} is not tied to a classroom story.`);
    if (!item.challenge.endsWith(".")) throw new Error(`${item.path} should be one sentence.`);
    if (item.origin === "curated") slugs.add(item.story.slug);
  }
  if (slugs.size < 10) throw new Error("Curated kindness challenges should point at real stories.");
}

function assertKindnessAmbassadors() {
  const empty = readAmbassadorFile({ months: [] });
  if ("error" in empty) throw new Error(empty.error);
  const extra = readAmbassadorFile({
    months: [
      {
        month: "2026-11",
        classes: [
          {
            group: "Room 4",
            city: "Boise",
            region: "Idaho",
            act: "The class wrote thank-you notes to the school librarians.",
            students: "hidden",
          },
        ],
      },
    ],
  });
  if (!("error" in extra)) throw new Error("A shoutout file should reject a student-name field.");
  const mailed = readAmbassadorFile({
    months: [
      {
        month: "2026-11",
        classes: [
          {
            group: "Room 4",
            city: "Boise",
            region: "Idaho",
            act: "Notes for the librarians, and a contact at class@example.com today.",
          },
        ],
      },
    ],
  });
  if (!("error" in mailed)) throw new Error("A shoutout should not publish an email address.");
  const duplicate = readAmbassadorFile({
    months: [
      { month: "2026-11", classes: [] },
      { month: "2026-11", classes: [] },
    ],
  });
  if (!("error" in duplicate)) throw new Error("A shoutout file should reject a duplicate month.");

  if (stateCodeFromRegion("Idaho") !== "ID") throw new Error("Idaho should map to a state code.");
  if (stateCodeFromRegion("Washington, D.C.") !== "DC") throw new Error("Washington, D.C. should map to DC.");
  if (stateCodeFromRegion("Kenya")) throw new Error("A country should not be stored as a US state code.");

  const signup = parseAmbassadorSignup({
    name: "Leader",
    email: "leader@example.com",
    city: "Boise",
    region: "Idaho",
    group: "Room 4",
    grades: "3-5",
  });
  if ("error" in signup) throw new Error(signup.error);
  if (!signup.summary.startsWith(AMBASSADOR_SIGNUP_LABEL)) {
    throw new Error("The class signup should be labeled Kindness Ambassadors class signup.");
  }
  if (signup.state !== "ID" || !signup.summary.includes("Room 4") || !signup.summary.includes("3-5")) {
    throw new Error("The class signup should keep the group, the grade range, and the state.");
  }
  const subject = storyTipSubject(signup.summary);
  if (!subject.endsWith(AMBASSADOR_SIGNUP_LABEL)) {
    throw new Error("The signup email subject should name the Kindness Ambassadors class signup.");
  }
  const bodies = storyTipBodies({ ...signup, receivedAt: "2026-11-01T15:00:00.000Z" });
  if (!bodies.text.includes("Idaho (ID)") || !bodies.text.includes("State or country: Idaho")) {
    throw new Error("The signup email should show the state or country the teacher typed.");
  }

  const abroad = parseAmbassadorSignup({
    name: "Leader",
    email: "leader@example.com",
    city: "Nairobi",
    region: "Kenya",
    group: "Library club",
    grades: "K-5",
  });
  if ("error" in abroad) throw new Error(abroad.error);
  if (abroad.state) throw new Error("A country should stay in the region line, not a state code.");
  const abroadBody = storyTipBodies({ ...abroad, receivedAt: "2026-11-01T15:00:00.000Z" });
  if (abroadBody.text.includes("State: (not provided)")) {
    throw new Error("A country signup should not say the state was missing.");
  }
  if (!abroadBody.text.includes("Kenya")) throw new Error("A country signup should keep the country.");

  const roster = parseAmbassadorSignup({
    name: "Ana, Ben, Cam, Dia",
    email: "leader@example.com",
    city: "Boise",
    region: "Idaho",
    group: "Room 4",
    grades: "3-5",
  });
  if (!("error" in roster)) throw new Error("A list of names should not be accepted as the contact.");
  const photos = parseAmbassadorSignup({
    name: "Leader",
    email: "leader@example.com",
    city: "Boise",
    region: "Idaho",
    group: "Room 4",
    grades: "3-5",
    photos: "class.jpg",
  });
  if (!("error" in photos)) throw new Error("A photo field should be rejected.");

  const report = parseAmbassadorReport({
    name: "Leader",
    email: "leader@example.com",
    city: "Boise",
    region: "Idaho",
    group: "Room 4",
    act: "The class wrote thank-you notes to the school librarians.",
  });
  if ("error" in report) throw new Error(report.error);
  if (!report.summary.startsWith(AMBASSADOR_NOTE_LABEL)) {
    throw new Error("A weekly note should be labeled as a Kindness Ambassadors class note.");
  }
  if (!storyTipSubject(report.summary).endsWith(AMBASSADOR_NOTE_LABEL)) {
    throw new Error("The weekly note subject should name the class note.");
  }

  const months = shoutoutMonthsToPrerender();
  const current = currentAmbassadorMonth();
  if (!months.includes(current)) throw new Error("The current month should have a shoutouts page even when it is empty.");
  const featured = indexableShoutoutMonths();
  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(AMBASSADORS_PATH))) throw new Error("The sitemap should include Kindness Ambassadors.");
  if (!urls.includes(absoluteUrl(AMBASSADOR_CERTIFICATE_PATH))) {
    throw new Error("The sitemap should include the Kindness Ambassador certificate.");
  }
  for (const month of featured) {
    if (!urls.includes(absoluteUrl(shoutoutsPath(month)))) {
      throw new Error(`The sitemap should include shoutouts for ${month}.`);
    }
  }
  for (const month of months) {
    if (!featured.includes(month) && urls.includes(absoluteUrl(shoutoutsPath(month)))) {
      throw new Error(`${month} has no classes and should stay out of the sitemap.`);
    }
  }

  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("AMBASSADORS_PATH")) throw new Error("The footer should link to Kindness Ambassadors.");
  const week = fs.readFileSync(path.join(process.cwd(), "app/(site)/kindness-challenge/[start]/page.tsx"), "utf8");
  if (!week.includes("Ambassador classes: tell us how it went")) {
    throw new Error("Each kindness challenge week should invite ambassador classes to tell how it went.");
  }
  const shoutPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/kindness-ambassadors/shoutouts/[month]/page.tsx"), "utf8");
  if (!shoutPage.includes("Be the first class featured")) {
    throw new Error("An empty shoutouts month should invite the first class.");
  }
  if (!shoutPage.includes("index: false")) throw new Error("An empty shoutouts month should be noindex.");
  const sheet = fs.readFileSync(path.join(process.cwd(), "app/(site)/kindness-ambassadors/certificate/certificate-sheet.tsx"), "utf8");
  if (/localStorage|sessionStorage|indexedDB|fetch\(/.test(sheet)) {
    throw new Error("The certificate should keep the class name on the page only.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("AMBASSADORS_PATH") || !indexNow.includes("indexableShoutoutMonths")) {
    throw new Error("IndexNow should list the program and only shoutout months that have a class.");
  }
  const submit = fs.readFileSync(path.join(process.cwd(), "app/(site)/submit/page.tsx"), "utf8");
  if (!submit.includes("kindness-ambassadors") && !submit.includes("ambassadorFormMode")) {
    throw new Error("The signup should use the existing submit page.");
  }
  console.log(`Kindness Ambassadors: ${featured.length} months with shoutouts, ${months.length} pages built.`);
}

function sampleIndexStory(partial: Partial<IndexStory> & Pick<IndexStory, "slug" | "date">): IndexStory {
  return {
    title: `A verified good news story ${partial.slug}`,
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "community",
    tags: ["parks"],
    howToHelp: [{ label: "Learn more", url: "https://example.org/learn", kind: "learn" }],
    image: `/images/stories/${partial.slug}.webp`,
    imageAlt: "A photo from the month",
    ...partial,
  };
}

function assertGoodNewsIndex() {
  if (FIRST_INDEX_MONTH !== "2026-10") throw new Error("The first Good News Index edition is October 2026.");
  if (monthEnd("2026-10") !== "2026-10-31") throw new Error("October should close on the 31st.");
  if (monthEnd("2026-02") !== "2026-02-28") throw new Error("February 2026 should close on the 28th.");
  if (MAX_PRERENDERED_INDEXES < 600) {
    throw new Error(`MAX_PRERENDERED_INDEXES is ${MAX_PRERENDERED_INDEXES}. Keep it at or above 600 so decades of monthly pages stay static.`);
  }
  if (populationTotal() !== POPULATION_US_TOTAL) {
    throw new Error(`Population table sums to ${populationTotal()}, not ${POPULATION_US_TOTAL}.`);
  }
  if (populationOf("CO") !== 5_957_493) throw new Error("Colorado's July 1, 2024 population should be 5,957,493.");
  for (const state of STATES) {
    if (!populationOf(state.code)) throw new Error(`No Census population for ${state.code}.`);
  }
  if (helpUrlKey("https://www.Example.org/give/") !== "example.org/give") {
    throw new Error("A help URL key should drop www, the query string, and a trailing slash.");
  }
  if (helpUrlKey("https://www.Example.org/give/") !== helpUrlKey("https://example.org/give?utm=1")) {
    throw new Error("www and a query string should not make a second help link.");
  }

  const september = buildIndexes(
    [
      sampleIndexStory({ slug: "sept", date: "2026-09-20" }),
      sampleIndexStory({ slug: "oct", date: "2026-10-02" }),
    ],
    "2026-10-21",
  );
  if (september.length !== 1 || september[0].month !== "2026-10" || september[0].storyCount !== 1) {
    throw new Error("Stories dated before October 2026 should stay out of the index.");
  }
  if (!september[0].inProgress || !september[0].updatedLabel.startsWith("Month to date.")) {
    throw new Error("October should be month to date on October 21.");
  }

  const futureMonth = buildIndexes([sampleIndexStory({ slug: "nov", date: "2026-11-02" })], "2026-10-21");
  if (futureMonth.length) throw new Error("A month that has not started should wait.");

  const windowed = buildIndexes(
    [
      sampleIndexStory({ slug: "late", date: "2026-10-25" }),
      sampleIndexStory({ slug: "today", date: "2026-10-21" }),
      sampleIndexStory({ slug: "early", date: "2026-10-01" }),
    ],
    "2026-10-21",
  );
  const windowSlugs = windowed[0]?.stories.map((story) => story.slug).sort().join(",");
  if (windowSlugs !== "early,today") throw new Error(`A story dated after the build day should wait. Got ${windowSlugs}.`);

  const shared = buildIndexes(
    [
      sampleIndexStory({
        slug: "shared",
        date: "2026-10-10",
        state: "OH",
        alsoStates: ["WY"],
        kidFriendly: true,
      }),
    ],
    "2026-10-21",
  )[0];
  const ohio = shared.states.find((state) => state.code === "OH");
  const wyoming = shared.states.find((state) => state.code === "WY");
  const alabama = shared.states.find((state) => state.code === "AL");
  if (shared.usCount !== 1 || ohio?.stories !== 1 || wyoming?.stories !== 1) {
    throw new Error("alsoStates should count the story in each listed state and once in the national total.");
  }
  if (ohio?.rank !== 1 || wyoming?.rank !== 1 || ohio?.rankLabel !== "tied for 1st" || wyoming?.rankLabel !== "tied for 1st") {
    throw new Error(`Tied states should share 1st. Got ${ohio?.rankLabel} and ${wyoming?.rankLabel}.`);
  }
  if (alabama?.rank !== undefined || alabama?.rankLabel !== "—") {
    throw new Error("A state with no story should be listed and left unranked.");
  }
  if (shared.states.length !== 51) throw new Error("Every edition should list the 50 states and the District of Columbia.");
  if (shared.kidUsCount !== 1 || ohio?.kidStories !== 1 || wyoming?.kidStories !== 1) {
    throw new Error("A classroom story should count once nationally and in each state it appears in.");
  }
  if (ohio && ohio.perMillion !== storiesPerMillion(ohio.stories, ohio.population)) {
    throw new Error("The per-person rate should be stories divided by population, times one million.");
  }

  const helped = buildIndexes(
    [
      sampleIndexStory({
        slug: "give-a",
        date: "2026-10-08",
        state: "CO",
        howToHelp: [
          { label: "Give", url: "https://www.Example.org/give/", kind: "donate" },
          { label: "Read", url: "https://example.org/about", kind: "learn" },
        ],
      }),
      sampleIndexStory({
        slug: "give-b",
        date: "2026-10-09",
        state: "CO",
        howToHelp: [
          { label: "Give again", url: "https://example.org/give?utm=1", kind: "donate" },
          { label: "Thanks", url: "https://example.org/thanks", kind: "thank" },
        ],
      }),
    ],
    "2026-10-21",
  )[0];
  const helpedColorado = helped.states.find((state) => state.code === "CO");
  if (helpedColorado?.helpLinks !== 2 || helped.helpLinkCount !== 2) {
    throw new Error(`Donate and thank links should collapse www and query strings, and learn-more links should stay out. Got ${helpedColorado?.helpLinks} / ${helped.helpLinkCount}.`);
  }

  const closed = buildIndexes([sampleIndexStory({ slug: "oct-only", date: "2026-10-15" })], "2026-11-02")[0];
  if (closed.inProgress || closed.title.includes("month to date") || !closed.title.includes("October 2026")) {
    throw new Error(`A finished month should drop the month-to-date label. Got ${closed.title}.`);
  }
  if (!closed.updatedLabel.startsWith("Closed edition.")) throw new Error("A finished month should say it is a closed edition.");

  const csv = renderIndexCsv(shared);
  if (!csv.startsWith("\uFEFF")) throw new Error("The CSV should start with a UTF-8 BOM.");
  if (!csv.includes("not a measure of how good a state is")) throw new Error("The CSV should carry the methodology caveat.");
  if (!csv.includes("NST-EST2024-POP")) throw new Error("The CSV should cite the Census population table.");
  if (!csv.includes("state,OH,Ohio,1,")) throw new Error("The CSV should include the Ohio state row.");
  if (!shared.citation.includes(siteConfig.editor.name) || !shared.citation.includes(absoluteUrl(shared.path))) {
    throw new Error(`The citation should name the editorial team and the edition URL. Got ${shared.citation}`);
  }

  const today = mountainDay();
  const published = getPublishedStories().filter((story) => story.date <= today);
  const indexes = buildIndexes(published, today);
  if (indexes.length > MAX_PRERENDERED_INDEXES) {
    throw new Error(`${indexes.length} index editions exceed the prerender cap of ${MAX_PRERENDERED_INDEXES}. Raise MAX_PRERENDERED_INDEXES.`);
  }
  if (indexes.some((edition) => edition.month < FIRST_INDEX_MONTH)) {
    throw new Error("An edition before October 2026 should not be built.");
  }
  if (getPublishedIndexes().length !== indexes.length) {
    throw new Error("Published index pages should match the editions built from the archive.");
  }
  const october = indexes.find((edition) => edition.month === "2026-10");
  if (!october) throw new Error("October 2026 should be an edition.");
  const octoberStories = published.filter((story) => story.date.startsWith("2026-10"));
  if (october.storyCount !== octoberStories.length) {
    throw new Error(`October story count ${october.storyCount} does not match the archive (${octoberStories.length}).`);
  }
  const inState = (code: string) =>
    octoberStories.filter((story) => story.country === "US" && (story.state === code || story.alsoStates.includes(code)));
  const coloradoStories = inState("CO");
  const colorado = october.states.find((state) => state.code === "CO");
  const maryland = october.states.find((state) => state.code === "MD");
  const district = october.states.find((state) => state.code === "DC");
  const wyomingRow = october.states.find((state) => state.code === "WY");
  if (!colorado || colorado.stories !== coloradoStories.length) {
    throw new Error(`Colorado's row (${colorado?.stories}) does not match stories filed there (${coloradoStories.length}).`);
  }
  const us = octoberStories.filter((story) => story.country === "US").length;
  const world = octoberStories.filter((story) => story.country !== "US").length;
  const kids = octoberStories.filter((story) => story.kidFriendly);
  if (october.usCount !== us || october.worldCount !== world || october.kidCount !== kids.length) {
    throw new Error(`October totals drifted: page ${october.usCount}/${october.worldCount}/${october.kidCount}, archive ${us}/${world}/${kids.length}.`);
  }
  if (october.kidUsCount !== kids.filter((story) => story.country === "US").length) {
    throw new Error("Classroom stories in the United States should count each story once.");
  }
  if (october.kidUsCount + october.kidWorldCount !== october.kidCount) {
    throw new Error("Classroom counts should add up to the classroom total.");
  }
  if (october.states.length !== STATES.length) throw new Error("October should list every state and the District of Columbia.");
  const categorySum = october.categories.reduce((sum, category) => sum + category.count, 0);
  if (categorySum !== october.storyCount) throw new Error("Category counts should add up to the story count.");
  const community = octoberStories.filter((story) => story.category === "community").length;
  if (october.categories.find((category) => category.slug === "community")?.count !== community) {
    throw new Error("The community category count does not match the archive.");
  }
  const countrySum = october.countries.reduce((sum, country) => sum + country.count, 0);
  if (countrySum !== october.worldCount) throw new Error("Country counts should add up to the world total.");
  const nationalHelp = new Set<string>();
  const coloradoHelp = new Set<string>();
  for (const story of octoberStories) {
    for (const link of story.howToHelp) {
      if (!isSupportKind(link.kind)) continue;
      nationalHelp.add(helpUrlKey(link.url));
    }
  }
  for (const story of coloradoStories) {
    for (const link of story.howToHelp) {
      if (!isSupportKind(link.kind)) continue;
      coloradoHelp.add(helpUrlKey(link.url));
    }
  }
  if (nationalHelp.size !== october.helpLinkCount || coloradoHelp.size !== colorado.helpLinks) {
    throw new Error(`Help-link counts drifted: national ${october.helpLinkCount} vs ${nationalHelp.size}, Colorado ${colorado.helpLinks} vs ${coloradoHelp.size}.`);
  }
  const expectedRate = storiesPerMillion(colorado.stories, colorado.population);
  if (colorado.perMillion !== expectedRate || colorado.perMillionLabel !== formatPerMillion(expectedRate, colorado.stories)) {
    throw new Error("Colorado's per-million display should follow the unrounded Census rate.");
  }
  if (october.inProgress !== (monthKey(today) === "2026-10")) {
    throw new Error("October is month to date only while the build day is still in October.");
  }
  const map = renderIndexMap(october.states);
  if (map.includes('aria-label="Colorado"') || !map.includes("Colorado,")) {
    throw new Error("The map label should include Colorado's count.");
  }
  if (!map.includes("dccircle dc band-")) throw new Error("The District of Columbia circle should take a band color.");
  for (const state of october.states) {
    if (!map.includes(`class="${state.code.toLowerCase()} band-`)) {
      throw new Error(`The map is missing a band for ${state.name}.`);
    }
  }
  const realCsv = renderIndexCsv(october);
  if (!realCsv.includes(`state,CO,Colorado,${colorado.stories},`)) {
    throw new Error("The October CSV should include Colorado's story count.");
  }
  const link = stateIndexLink({ name: "Colorado", slug: "colorado" }, today);
  const edition = latestIndex();
  if (!edition) throw new Error("The archive should have a Good News Index edition.");
  if (edition.month === monthKey(today) && link?.label !== "See how Colorado ranks this month") {
    throw new Error(`The open month should use the this-month state link. Got ${link?.label}.`);
  }
  if (link?.href !== `${edition.path}#colorado`) throw new Error(`State pages should link to the state row. Got ${link?.href}.`);
  for (const code of ["MD", "DC", "WY"]) {
    const row = october.states.find((state) => state.code === code);
    const count = inState(code).length;
    if (row?.stories !== count) {
      throw new Error(`${code} has ${row?.stories} on the page and ${count} in the archive.`);
    }
  }
  const topCountry = october.countries[0];
  if (topCountry) {
    const archiveCount = octoberStories.filter((story) => story.country === topCountry.code).length;
    if (archiveCount !== topCountry.count) {
      throw new Error(`${topCountry.label} has ${topCountry.count} on the page and ${archiveCount} in the archive.`);
    }
  }

  const leaders = october.states
    .filter((state) => state.stories > 0)
    .slice(0, 5)
    .map((state) => `${state.code} ${state.stories} (${state.rankLabel})`)
    .join(", ");
  console.log(
    `Good News Index ${october.month} through ${october.latest}: ${october.storyCount} stories, US ${october.usCount}, world ${october.worldCount}, classroom ${october.kidCount} (US ${october.kidUsCount}, world ${october.kidWorldCount}), help links ${october.helpLinkCount}, places with a story ${october.statesWithStories}. Leaders: ${leaders}. CO ${colorado.stories} ${colorado.rankLabel}, ${colorado.perMillionLabel} per million = ${colorado.stories} / ${colorado.population} * 1000000. MD ${maryland?.stories} (${maryland?.rankLabel}), DC ${district?.stories} (${district?.rankLabel}), WY ${wyomingRow?.stories} (${wyomingRow?.rankLabel}, ${wyomingRow?.perMillionLabel} per million). ${topCountry ? `Top country ${topCountry.label} ${topCountry.count}.` : "No world stories."} Editions ${indexes.length}.`,
  );
}

function samplePackStory(partial: Partial<PackCandidate> & Pick<PackCandidate, "slug" | "date">): PackCandidate {
  return {
    title: `Classroom story ${partial.slug}`,
    city: "Denver",
    country: "US",
    state: "CO",
    category: "animals",
    kidFriendly: true,
    kidSummary: "A short classroom summary a teacher can read aloud to the class without adding anything.",
    kidQuestions: ["What did the people in this story do?", "How could a class try something kind this week?"],
    image: `/images/stories/${partial.slug}.webp`,
    imageAlt: "A photo from the classroom pack",
    ...partial,
  };
}

function assertClassroomPacks() {
  if (CLASSROOM_INDEX_PATH !== "/classroom") throw new Error("The classroom index should live at /classroom.");
  if (!CLASSROOM_INDEX_TITLE.toLowerCase().includes("good news for kids this week")) {
    throw new Error("The classroom index title should target good news for kids this week.");
  }
  if (!CLASSROOM_INDEX_DESCRIPTION.toLowerCase().includes("current events for kids, printable")) {
    throw new Error("The classroom index description should target current events for kids printable.");
  }
  const questions = [
    "What did the people in this story do?",
    "How could a class try something kind this week?",
    "Who would you tell about it?",
  ];
  if (packQuestions({ kidQuestions: questions }).length !== 2) throw new Error("A pack should print one or two discussion questions.");
  if (packVocabulary({}) || packVocabulary({ kidWord: "nest" })) throw new Error("A missing vocabulary word should be omitted.");
  const vocab = packVocabulary({ kidWord: " nest ", kidDefinition: " A home a bird builds. " });
  if (!vocab || vocab.word !== "nest" || vocab.definition !== "A home a bird builds.") {
    throw new Error("A vocabulary line should appear only when the story already has a word and a definition.");
  }
  if (whereInTheWorld(samplePackStory({ slug: "denver", date: "2026-10-07" })) !== "Denver, Colorado, United States") {
    throw new Error("A US classroom story should name the city, state, and country.");
  }
  if (whereInTheWorld(samplePackStory({ slug: "osaka", date: "2026-10-07", country: "JP", state: undefined, city: "Osaka" })) !== "Osaka, Japan") {
    throw new Error("A world classroom story should name the city and country once.");
  }

  const bare = samplePackStory({ slug: "bare", date: "2026-10-07", kidFriendly: false, kidSummary: undefined, kidQuestions: undefined });
  const onlyReady = samplePackStory({ slug: "ready-one", date: "2026-10-07" });
  const padded = selectPackStories([bare, bare, bare, bare, onlyReady]);
  if (padded.length !== 1 || padded[0].slug !== "ready-one") {
    throw new Error("A short week should not be filled with stories that have no read-aloud.");
  }

  const animals = ["CO", "OH", "ME", "TX", "CA"].map((state, index) =>
    samplePackStory({ slug: `animal-${state.toLowerCase()}`, date: addDays("2026-10-22", -index), state, category: "animals" }),
  );
  const community = samplePackStory({
    slug: "community-one",
    date: "2026-10-18",
    state: "CO",
    category: "community",
    city: "Boulder",
  });
  const mixed = selectPackStories([...animals, community]);
  if (!mixed.some((story) => story.slug === "community-one")) {
    throw new Error("The pack should mix categories instead of five stories from one section.");
  }
  const france = samplePackStory({
    slug: "lyon",
    date: "2026-10-21",
    country: "FR",
    state: undefined,
    city: "Lyon",
    category: "science",
  });
  const japan = samplePackStory({
    slug: "osaka",
    date: "2026-10-16",
    country: "JP",
    state: undefined,
    city: "Osaka",
    category: "animals",
  });
  const worldly = selectPackStories([...animals, community, japan, france]);
  if (worldly[0]?.slug !== "lyon") throw new Error("The newest classroom-ready world story should lead the pack.");
  if (worldly.length !== PACK_SIZE) throw new Error("A full week should stop at five stories.");
  const plainWorld = samplePackStory({
    slug: "paris",
    date: "2026-10-21",
    country: "FR",
    state: undefined,
    city: "Paris",
    kidFriendly: false,
    kidSummary: undefined,
    kidQuestions: undefined,
  });
  if (selectPackStories([...animals, plainWorld]).some((story) => story.country !== "US")) {
    throw new Error("A world story without classroom text should stay out of the pack.");
  }
  const forward = selectPackStories([france, japan, ...animals]).map((story) => story.slug).join(",");
  const backward = selectPackStories([...animals].reverse().concat([japan, france])).map((story) => story.slug).join(",");
  if (forward !== backward) throw new Error("Pack selection should stay the same if the input order changes.");

  const early = buildClassroomPacks(
    [samplePackStory({ slug: "early", date: "2026-09-30" })],
    "2026-10-20",
  );
  if (early.length) throw new Error("A week before launch should not be a classroom pack.");
  const future = buildClassroomPacks(
    [samplePackStory({ slug: "future", date: "2026-10-26" })],
    "2026-10-20",
  );
  if (future.length) throw new Error("A week that has not started should not be a classroom pack.");
  const finished = buildClassroomPacks(
    [
      samplePackStory({ slug: "mon", date: "2026-10-05", category: "heroes", state: "UT" }),
      samplePackStory({ slug: "wed", date: "2026-10-07", category: "community", state: "NM" }),
    ],
    "2026-10-20",
  );
  if (finished.length !== 1 || finished[0].path !== "/classroom/week/2026-10-05" || finished[0].inProgress) {
    throw new Error("Classroom packs should use the Monday of the week, the same key as the roundup.");
  }
  if (finished[0].friday !== "2026-10-09" || !finished[0].teacherNote.includes("shorter than five")) {
    throw new Error("A two-story week should name Friday and say the pack is shorter than five.");
  }
  if (!finished[0].teacherNote.includes("10 to 15 minutes") || !finished[0].teacherNote.includes("grades 1 to 6")) {
    throw new Error("The teacher note should cover a 10 to 15 minute class for grades 1 to 6.");
  }
  if (!finished[0].challenge.includes("heroes") || !finished[0].challenge.includes("community") || finished[0].challenge.includes("Classroom story")) {
    throw new Error("The kindness challenge should use the week's sections and places, not a story title.");
  }
  if (!finished[0].description.toLowerCase().includes("good news for kids this week") || !finished[0].description.toLowerCase().includes("current events for kids, printable")) {
    throw new Error("A pack description should use the classroom search phrases.");
  }
  const open = buildClassroomPacks(
    Array.from({ length: 6 }, (_, index) =>
      samplePackStory({
        slug: `open-${index}`,
        date: addDays("2026-10-19", index % 4),
        category: index % 2 === 0 ? "animals" : "science",
        state: index % 2 === 0 ? "CO" : "WA",
      }),
    ),
    "2026-10-22",
  );
  if (open.length !== 1 || !open[0].inProgress || open[0].stories.length !== PACK_SIZE || open[0].title.includes("shorter")) {
    throw new Error("The open week should stay marked so far and still cap at five stories.");
  }
  if (open[0].teacherNote.includes("shorter than five")) throw new Error("Five or more classroom stories should not be described as a short pack.");

  const markup = JSON.stringify(
    classroomJsonLd({
      name: finished[0].title,
      description: finished[0].description,
      path: finished[0].path,
      crumbs: [{ name: "Good News Friday", path: CLASSROOM_INDEX_PATH }],
      resources: finished[0].stories.map((story) => ({ name: story.title, path: `/story/${story.slug}` })),
      learningResourceType: "lesson plan",
      timeRequired: "PT15M",
    }),
  );
  if (!markup.includes("LearningResource") || !markup.includes("CollectionPage") || !markup.includes("educationalLevel") || !markup.includes("Ages 6–11 (grades 1–6)")) {
    throw new Error("A pack should be a LearningResource collection with an age level.");
  }

  const today = mountainDay();
  const current = weekStart(today);
  const launch = launchWeekStart();
  const packs = getClassroomPacks();
  const published = getPublishedStories();
  const readyWeeks = new Set<string>();
  let vocabCount = 0;
  for (const story of published) {
    if (story.kidFriendly && !isClassroomReady(story)) {
      throw new Error(`${story.slug} is kid-friendly but cannot be read aloud.`);
    }
    if (packVocabulary(story)) vocabCount += 1;
    if (!isClassroomReady(story)) continue;
    const start = weekStart(story.date);
    if (start < launch || start > current) continue;
    readyWeeks.add(start);
  }
  const packed = new Set(packs.map((pack) => pack.start));
  for (const start of readyWeeks) {
    if (!packed.has(start)) throw new Error(`${start} has a classroom story and should be a Good News Friday pack.`);
  }
  for (const pack of packs) {
    if (!readyWeeks.has(pack.start)) throw new Error(`${pack.path} has no classroom story.`);
    if (pack.stories.length < 1 || pack.stories.length > PACK_SIZE) throw new Error(`${pack.path} should have 1 to 5 stories.`);
    if (pack.start !== weekStart(pack.start) || pack.path !== `/classroom/week/${pack.start}`) {
      throw new Error(`${pack.path} should be keyed to Monday.`);
    }
    if (pack.inProgress !== (pack.start === current)) throw new Error(`${pack.path} has the wrong so-far flag.`);
    const weekStories = published.filter((story) => isClassroomReady(story) && weekStart(story.date) === pack.start);
    const selected = selectPackStories(weekStories).map((story) => story.slug).join(",");
    if (selected !== pack.stories.map((story) => story.slug).join(",")) {
      throw new Error(`${pack.path} selection does not match the pack rules.`);
    }
    if (weekStories.some((story) => story.country !== "US") && !pack.stories.some((story) => story.country !== "US")) {
      throw new Error(`${pack.path} left out a world story.`);
    }
    for (const story of pack.stories) {
      if (!story.kidSummary || packQuestions(story).length < 1) throw new Error(`${story.slug} is in a pack without a read-aloud.`);
    }
  }
  if (readyWeeks.has(launch) && packs[0]?.start !== launch) {
    throw new Error("Launch week has classroom stories and should be the first pack.");
  }
  const teacherForm = 'variant="inline" interest="teachers"';
  const indexPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/page.tsx"), "utf8");
  const weekPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/week/[start]/page.tsx"), "utf8");
  const homePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  const signup = fs.readFileSync(path.join(process.cwd(), "components/email-signup.tsx"), "utf8");
  if ((indexPage.match(/<EmailSignup/g) || []).length !== 1 || !indexPage.includes(teacherForm)) {
    throw new Error("The classroom index should keep one teacher form.");
  }
  if (indexPage.indexOf(teacherForm) < indexPage.indexOf("week-index")) {
    throw new Error("The teacher form should sit after the pack list.");
  }
  if ((weekPage.match(/<EmailSignup/g) || []).length !== 1 || weekPage.indexOf(teacherForm) < weekPage.lastIndexOf("</article>")) {
    throw new Error("Each classroom pack page should show the teacher form after the pack.");
  }
  if (!signup.includes("Join the teacher list") || !signup.includes("Get the Top 5")) {
    throw new Error("The teacher form and the daily signup should keep their labels.");
  }
  if (homePage.includes('interest="teachers"')) throw new Error("The homepage signup should stay the daily list.");
  for (const file of [
    "app/(site)/morning-announcements/page.tsx",
    "app/(site)/morning-announcements/[date]/page.tsx",
    "app/(site)/morning-announcements/teacher-signup.tsx",
  ]) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (text.includes("owner.name}.")) {
      throw new Error(`${file} adds a second period after the owner name.`);
    }
  }
  const short = packs.filter((pack) => pack.stories.length < PACK_SIZE).map((pack) => `${pack.start} (${pack.stories.length})`);
  console.log(
    `Classroom packs: ${packs.length} since ${launch}. Vocabulary fields: ${vocabCount}. Shorter than five: ${short.join(", ") || "none"}.`,
  );
}

function assertThanksBoard() {
  const board = thanksBoard();
  if (board.total !== 51 || board.slots.length !== 51) {
    throw new Error("The thanks hub should cover 50 states and Washington, D.C.");
  }
  if (new Set(board.slots.map((slot) => slot.state.code)).size !== 51) {
    throw new Error("The thanks hub repeated a state.");
  }
  if (board.filled !== board.slots.filter((slot) => slot.story).length) {
    throw new Error("The thanks fill count does not match the slots.");
  }
  for (const slot of board.slots) {
    if (!slot.story) continue;
    if (slot.story.country !== "US" || (slot.story.state !== slot.state.code && !slot.story.alsoStates.includes(slot.state.code))) {
      throw new Error(`${slot.state.code} picked ${slot.story.slug}, which is not filed there`);
    }
  }
  const show = thanksBannerVisible(new Date("2026-11-15T18:00:00Z"));
  const before = thanksBannerVisible(new Date("2026-10-22T18:00:00Z"));
  const after = thanksBannerVisible(new Date("2026-12-01T18:00:00Z"));
  if (thanksSeason.banner) {
    if (!show || before || after) throw new Error("The thanks banner should show only from Nov 1 through Nov 30, 2026.");
  } else if (show || before || after) {
    throw new Error("thanksSeason.banner is false, so the homepage banner should stay hidden.");
  }
}

function credit(partial: Partial<OutletCredit> & Pick<OutletCredit, "slug" | "sourceName" | "sourceUrl">): OutletCredit {
  return {
    slug: partial.slug,
    title: partial.title ?? `A verified story from ${partial.sourceName}`,
    date: partial.date ?? "2026-10-01",
    sourceName: partial.sourceName,
    sourceUrl: partial.sourceUrl,
    country: partial.country ?? "US",
    state: partial.state,
    alsoStates: partial.alsoStates,
    help: partial.help,
  };
}

function assertOutlets() {
  if (outletNameKey("  ABC   News ") !== "abc") throw new Error("A trailing News should fold into the shorter name.");
  if (outletNameKey("ABC") !== "abc") throw new Error("Case should not split a newsroom.");
  if (outletNameKey("Good News Network") !== "good news network") {
    throw new Error("News in the middle of a name should stay.");
  }
  if (outletNameKey("The Herald-News") !== "the herald") throw new Error("A hyphenated trailing News should fold.");
  if (outletNameKey("News") !== "news") throw new Error("A name that is only News should stay.");

  const rows = buildOutlets([
    credit({ slug: "a", sourceName: "ABC News", sourceUrl: "https://www.abc.net.au/news/one", date: "2026-10-01", country: "AU" }),
    credit({ slug: "b", sourceName: "ABC", sourceUrl: "https://www.abc.net.au/news/two", date: "2026-10-02", country: "AU" }),
    credit({ slug: "c", sourceName: "ABC News", sourceUrl: "https://abcnews.go.com/one", date: "2026-10-03", country: "US", state: "NY" }),
    credit({ slug: "d", sourceName: "  Fox   2 Detroit ", sourceUrl: "https://www.fox2detroit.com/d", date: "2026-10-04", state: "MI" }),
    credit({ slug: "e", sourceName: "fox 2 detroit", sourceUrl: "https://fox2detroit.com/e", date: "2026-10-05", state: "MI" }),
    credit({ slug: "f", sourceName: "CBS Colorado", sourceUrl: "https://www.cbsnews.com/colorado/f", date: "2026-10-06", state: "CO" }),
    credit({ slug: "g", sourceName: "CBS Detroit", sourceUrl: "https://www.cbsnews.com/detroit/g", date: "2026-10-07", state: "MI" }),
    credit({ slug: "h", sourceName: "The Herald", sourceUrl: "https://www.herald.example/h", date: "2026-10-08", state: "OH" }),
    credit({ slug: "i", sourceName: "The Herald News", sourceUrl: "https://www.other.example/i", date: "2026-10-09", state: "PA" }),
    credit({ slug: "j", sourceName: "The Herald News", sourceUrl: "https://www.herald.example/j", date: "2026-10-10", state: "OH", alsoStates: ["KY"] }),
    credit({
      slug: "k",
      sourceName: "Lone Star",
      sourceUrl: "https://www.lone.example/k",
      date: "2026-10-11",
      state: "TX",
      alsoStates: ["OK"],
      help: [
        { label: "Friends, Inc.", url: "https://friends.example/help" },
        { label: "Friends, Inc.", url: "https://friends.example/help" },
      ],
    }),
  ]);

  const abcAu = rows.find((outlet) => outlet.domain === "abc.net.au");
  if (!abcAu || abcAu.count !== 2 || !abcAu.hasPage || abcAu.homepage !== "https://www.abc.net.au" || abcAu.name !== "ABC") {
    throw new Error("ABC and ABC News on the same domain should be one newsroom, named from the newest spelling when the counts tie.");
  }
  if (!abcAu.aliases.includes("ABC News") || abcAu.countries[0]?.code !== "AU" || abcAu.pagePath !== "/sources/abc") {
    throw new Error("The merged ABC newsroom should keep the other spelling and its country.");
  }
  const abcUs = rows.find((outlet) => outlet.domain === "abcnews.go.com");
  if (!abcUs || abcUs.count !== 1 || abcUs.hasPage || abcUs.slug === abcAu.slug) {
    throw new Error("The same trailing News on a different domain is a different newsroom, and it does not get a page.");
  }
  const fox = rows.find((outlet) => outlet.domain === "fox2detroit.com");
  if (!fox || fox.count !== 2 || fox.homepage !== "https://fox2detroit.com" || fox.name.toLowerCase() !== "fox 2 detroit") {
    throw new Error("www and spacing should not split a newsroom. The homepage follows the newest origin when they tie.");
  }
  const cbs = rows.filter((outlet) => outlet.domain === "cbsnews.com");
  if (cbs.length !== 2) throw new Error("Different station names on one domain stay separate.");
  const herald = rows.find((outlet) => outlet.domain === "herald.example");
  const otherHerald = rows.find((outlet) => outlet.domain === "other.example");
  if (!herald || herald.count !== 2 || herald.name !== "The Herald News" || !herald.states.some((state) => state.code === "KY")) {
    throw new Error("Trailing News merges only on the same domain, and alsoStates still count.");
  }
  if (!otherHerald || otherHerald.count !== 1 || otherHerald.slug === herald.slug) {
    throw new Error("A trailing News on another domain keeps its own page slug.");
  }
  const lone = rows.find((outlet) => outlet.domain === "lone.example");
  if (!lone || lone.states.map((state) => state.code).join(",") !== "OK,TX" || lone.help.length !== 1) {
    throw new Error("State names should be alphabetical, and duplicate help links should collapse.");
  }

  const csv = formatOutletCsv([
    {
      outlet: 'Say "Hello", Friends',
      domain: "example.com",
      homepage: "https://example.com",
      states: "Ohio",
      storyCount: 2,
      latestDate: "2026-10-11",
      storyUrls: "https://example.com/story/a | https://example.com/story/b",
      nonprofits: "Friends, Inc. (https://friends.example/help)",
    },
  ]);
  if (!csv.startsWith("outlet,domain,homepage,states,story_count,latest_date,story_urls,nonprofits\n")) {
    throw new Error("The outlet CSV header changed.");
  }
  if (!csv.includes('"Say ""Hello"", Friends"')) throw new Error("CSV fields should quote commas and escape quotes.");

  const live = getOutlets();
  const published = getPublishedStories();
  if (live.reduce((sum, outlet) => sum + outlet.count, 0) !== published.length) {
    throw new Error("Every published story should belong to exactly one newsroom.");
  }
  const slugs = new Set<string>();
  for (const outlet of live) {
    if (slugs.has(outlet.slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(outlet.slug)) {
      throw new Error(`Newsroom slug is missing or duplicated: ${outlet.slug}`);
    }
    slugs.add(outlet.slug);
    if (outlet.hasPage !== outlet.count >= 2 || Boolean(outlet.pagePath) !== outlet.hasPage) {
      throw new Error(`${outlet.name} has a page flag that does not match its story count.`);
    }
    if (outlet.domain.startsWith("www.") || !outlet.homepage.startsWith("https://")) {
      throw new Error(`${outlet.name} has a bad domain or homepage.`);
    }
  }
  for (const story of published) {
    const outlet = getOutletForStory(story);
    if (!outlet?.stories.some((item) => item.slug === story.slug)) {
      throw new Error(`${story.slug} is missing from the newsroom grouped by its source.`);
    }
  }
  const abcStories = published.filter((story) => {
    try {
      return new URL(story.sourceUrl).hostname.toLowerCase().replace(/^www\./, "") === "abc.net.au";
    } catch {
      return false;
    }
  });
  const abcSameName = abcStories.filter((story) => outletNameKey(story.sourceName) === "abc");
  if (abcSameName.length >= 2) {
    const outlet = getOutletForStory(abcSameName[0]);
    const folded = abcSameName.every((story) => outlet?.stories.some((item) => item.slug === story.slug));
    if (!outlet || outlet.domain !== "abc.net.au" || !folded) {
      throw new Error("ABC and ABC News on abc.net.au should be one credited newsroom.");
    }
  }
  if (live.filter((outlet) => outlet.domain === "cbsnews.com").length < 2) {
    throw new Error("Station names on cbsnews.com should stay separate.");
  }
  if (live.filter((outlet) => outlet.domain === "fox19.com").length < 2) {
    throw new Error("Different names on fox19.com should stay separate.");
  }
}

function sampleQuizStory(partial: Partial<QuizSource> & Pick<QuizSource, "slug" | "date">): QuizSource {
  return {
    title: `Neighbors kept a library hour going ${partial.slug}`,
    shortTitle: `Library hour ${partial.slug}`,
    city: "Denver",
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "community",
    image: `/images/stories/${partial.slug}.webp`,
    imageAlt: `People outside a small library for ${partial.slug}`,
    kidFriendly: false,
    ...partial,
  };
}

function givesAway(prompt: string, answer: string): boolean {
  const escaped = answer.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (escaped.length < 2) return false;
  return new RegExp(`\\b${escaped}\\b`, "i").test(prompt);
}

function assertQuizQuestion(question: QuizQuestion, bySlug: Map<string, QuizSource>, kidOnly: boolean) {
  if (question.choices.length !== 4) throw new Error(`${question.id} should have 4 choices.`);
  if (question.choices.map((choice) => choice.id).join("") !== "abcd") {
    throw new Error(`${question.id} should label choices a through d.`);
  }
  const answer = question.choices.find((choice) => choice.id === question.answerId);
  const subject = bySlug.get(question.storySlug);
  if (!answer || !subject) throw new Error(`${question.id} is missing its answer or story.`);
  if (answer.sourceSlug !== subject.slug) throw new Error(`${question.id} answer should come from its own story.`);
  if (quizChoiceLabel(subject, question.kind) !== answer.label) {
    throw new Error(`${question.id} answer label does not match the story.`);
  }
  if (question.kind !== "headline" && givesAway(question.prompt, answer.label)) {
    throw new Error(`${question.id} prompt gives away the answer.`);
  }
  const bannedStates = new Set((subject.alsoStates ?? []).map((code) => stateName(code)).filter(Boolean));
  const labels = new Set<string>();
  for (const choice of question.choices) {
    const key = choice.label.toLowerCase();
    if (labels.has(key)) throw new Error(`${question.id} repeats a choice.`);
    labels.add(key);
    const source = bySlug.get(choice.sourceSlug);
    if (!source) throw new Error(`${question.id} uses a choice from an unknown story.`);
    if (quizChoiceLabel(source, question.kind) !== choice.label) {
      throw new Error(`${question.id} choice was not taken from that story.`);
    }
    if (choice.id !== question.answerId && choice.sourceSlug === subject.slug) {
      throw new Error(`${question.id} uses the same story as a wrong answer.`);
    }
    if (question.kind === "state" && choice.id !== question.answerId && bannedStates.has(choice.label)) {
      throw new Error(`${question.id} offers another state from the same story as a wrong answer.`);
    }
    if (question.kind === "photo" && choice.image !== source.image) {
      throw new Error(`${question.id} photo choice does not use that story's photo.`);
    }
    if (kidOnly && !source.kidFriendly) throw new Error(`${question.id} kid-mode choice is not a classroom story.`);
  }
}

function assertQuizShape(questions: QuizQuestion[], bySlug: Map<string, QuizSource>, kidOnly: boolean) {
  if (questions.length < MIN_QUIZ_QUESTIONS || questions.length > MAX_QUIZ_QUESTIONS) {
    throw new Error(`A quiz should have 5 to 7 questions. Got ${questions.length}.`);
  }
  questions.forEach((question, index) => {
    if (question.id !== `q${index + 1}`) throw new Error("Question ids should stay in play order.");
    assertQuizQuestion(question, bySlug, kidOnly);
  });
}

function assertQuizzes() {
  if (quizShareText(6, 7) !== `I got 6/7 on this week's ${siteConfig.name} Good News Quiz`) {
    throw new Error("Share text should be the spoiler-free score line.");
  }
  if (quizShareUrl("/quiz/2026-10-19", false) !== `${siteConfig.url}/quiz/2026-10-19`) {
    throw new Error("Share link should be the quiz page.");
  }
  if (quizShareUrl("/quiz/2026-10-19", true) !== `${siteConfig.url}/quiz/2026-10-19?kids=1`) {
    throw new Error("Kid mode share link should keep the score text and add the kid flag.");
  }

  const diverse = [
    sampleQuizStory({ slug: "meal-one", date: "2026-10-06", city: "Denver", state: "CO", category: "community", kidFriendly: true }),
    sampleQuizStory({ slug: "meal-two", date: "2026-10-07", city: "Saint Paul", state: "MN", category: "heroes", kidFriendly: true }),
    sampleQuizStory({ slug: "meal-three", date: "2026-10-08", city: "Austin", state: "TX", category: "animals", kidFriendly: true }),
    sampleQuizStory({
      slug: "meal-four",
      date: "2026-10-09",
      city: "Portland",
      state: "OR",
      category: "science",
      kidFriendly: true,
      alsoStates: ["WA"],
    }),
    sampleQuizStory({ slug: "meal-five", date: "2026-10-10", city: "Augusta", state: "ME", category: "health-tech", kidFriendly: true }),
    sampleQuizStory({ slug: "meal-six", date: "2026-10-06", city: "Kyoto", country: "JP", state: undefined, category: "animals", kidFriendly: true }),
    sampleQuizStory({ slug: "meal-seven", date: "2026-10-11", city: "Nairobi", country: "KE", state: undefined, category: "community" }),
    sampleQuizStory({ slug: "meal-eight", date: "2026-10-05", city: "Savannah", state: "GA", category: "heroes", alsoStates: ["SC"] }),
  ];
  const lone = sampleQuizStory({
    slug: "lone-hour",
    date: "2026-10-13",
    city: "Boulder",
    state: "CO",
    category: "community",
    kidFriendly: true,
  });
  const made = buildQuizzes([...diverse, lone], "2026-10-20");
  if (made.length !== 2 || made[0]?.start !== "2026-10-05" || made[1]?.start !== "2026-10-12" || made[1]?.inProgress) {
    throw new Error("Sample weeks should make two finished quizzes.");
  }
  if (!made[0]?.kidQuestions.length || !made[1]?.kidQuestions.length) {
    throw new Error("Sample weeks with classroom stories should include kid mode.");
  }
  const during = buildQuizzes([...diverse, lone], "2026-10-07");
  if (during.length !== 1 || during[0]?.start !== "2026-10-05" || !during[0]?.inProgress) {
    throw new Error("The open week should be the only quiz while that week is in progress.");
  }
  if (buildQuizzes([sampleQuizStory({ slug: "too-early", date: "2026-09-29" })], "2026-10-20").length) {
    throw new Error("A week before launch should not get a quiz.");
  }
  if (buildQuizzes([sampleQuizStory({ slug: "too-late", date: "2026-10-26" })], "2026-10-20").length) {
    throw new Error("A week that has not started should not get a quiz.");
  }
  const thin = buildQuizzes(
    [
      sampleQuizStory({ slug: "thin-one", date: "2026-10-06", city: "Denver", state: "CO" }),
      sampleQuizStory({ slug: "thin-two", date: "2026-10-07", city: "Denver", state: "CO" }),
    ],
    "2026-10-20",
  );
  if (thin.length) throw new Error("Two stories that share a place cannot fill four choices.");
  if (
    buildQuizzes(
      [sampleQuizStory({ slug: "draft-only", date: "2026-10-06", draft: true, city: "Boise", state: "ID" })],
      "2026-10-20",
    ).length
  ) {
    throw new Error("Draft stories should stay out of the quiz.");
  }

  const published = getPublishedStories();
  const bySlug = new Map<string, QuizSource>(published.map((story) => [story.slug, story]));
  const real = buildQuizzes(published);
  if (JSON.stringify(real) !== JSON.stringify(buildQuizzes(published))) {
    throw new Error("Quiz generation should be deterministic.");
  }
  const today = weekStart(mountainDay());
  const launch = launchWeekStart();
  const counts = new Map<string, number>();
  for (const story of published) {
    const start = weekStart(story.date);
    if (start < launch || start > today) continue;
    counts.set(start, (counts.get(start) ?? 0) + 1);
  }
  const got = new Set(real.map((quiz) => quiz.start));
  for (const [start, count] of counts) {
    if (count >= 10 && !got.has(start)) {
      throw new Error(`Week ${start} has ${count} stories and should have a quiz.`);
    }
  }
  for (const start of got) {
    if (!counts.has(start)) throw new Error(`Quiz ${start} does not match a published week.`);
  }
  for (const quiz of real) {
    if (quiz.path !== `/quiz/${quiz.start}` || weekStart(quiz.start) !== quiz.start) {
      throw new Error(`Quiz path should be the Monday date. Got ${quiz.path}.`);
    }
    if (quiz.inProgress !== (quiz.start === today)) throw new Error("The open week flag should follow Mountain Time.");
    assertQuizShape(quiz.questions, bySlug, false);
    if (quiz.kidStoryCount >= 8 && quiz.kidQuestions.length < MIN_QUIZ_QUESTIONS) {
      throw new Error(`${quiz.start} has classroom stories but no kid-mode quiz.`);
    }
    if (quiz.kidQuestions.length) assertQuizShape(quiz.kidQuestions, bySlug, true);
    const data = quizJsonLd(quiz);
    const node = data["@graph"].find((item) => {
      const kind = item["@type"];
      return Array.isArray(kind) && kind.includes("Quiz") && kind.includes("LearningResource");
    });
    if (!node || !("author" in node)) throw new Error("Quiz structured data should be a Quiz and a LearningResource.");
    const author = node.author as { "@type"?: string; name?: string };
    if (author["@type"] !== "Organization" || author.name !== siteConfig.editor.name) {
      throw new Error("The quiz byline should be the editorial organization, not a person.");
    }
    const parts = node.hasPart as { acceptedAnswer?: { text?: string }; suggestedAnswer?: { text?: string }[] }[];
    if (parts.length !== quiz.questions.length) throw new Error("Structured data should list every question.");
    parts.forEach((part, index) => {
      const answer = quiz.questions[index]?.choices.find((choice) => choice.id === quiz.questions[index]?.answerId);
      if (part.acceptedAnswer?.text !== answer?.label) throw new Error("Structured data should name the accepted answer.");
      if (part.suggestedAnswer?.some((choice) => choice.text === answer?.label)) {
        throw new Error("Structured data should not list the right answer twice.");
      }
    });
  }
}

function assertOnThisDay() {
  const rejected = onThisDayFileSchema.safeParse({
    updated: "2026-10-25",
    days: [
      {
        month: 10,
        day: 25,
        prompts: ["What is one kind thing to try?", "What would your class headline be?"],
        entries: [
          {
            year: 1903,
            text: "One sentence is not enough when the schema also requires a second milestone.",
            kidLine: "A read-aloud line still needs a second milestone on the day.",
            sources: [{ name: "Example", url: "https://www.nasa.gov/history/" }],
          },
        ],
      },
    ],
  });
  if (rejected.success) throw new Error("A day with one milestone should fail.");
  if (parseMonthDaySlug("february-30")) throw new Error("February 30 should not be a page.");
  if (!parseMonthDaySlug("february-29")) throw new Error("February 29 should be a page.");
  if (onThisDayPath(10, 25) !== "/on-this-day/october-25") throw new Error("October 25 path changed.");
  const october = monthDayFromIso("2026-10-25");
  if (!october || october.month !== 10 || october.day !== 25) throw new Error("Archive dates should match month and day.");
  const file = loadOnThisDay();
  if (file.days.length < 68) throw new Error("October 25 through December 31 should each have milestones.");
  const matched = storiesForMonthDay(10, 25);
  if (matched.some((story) => !story.date.endsWith("-10-25"))) {
    throw new Error("October 25 archive list included another date.");
  }
  console.log(`On this day: ${file.days.length} seeded days, ${file.days.reduce((sum, day) => sum + day.entries.length, 0)} milestones.`);
}

function givingFixture(partial: {
  slug: string;
  state: string;
  label: string;
  url: string;
  kind?: GivingStory["howToHelp"][number]["kind"];
  tags?: string[];
  date?: string;
  city?: string;
}): GivingStory {
  return {
    slug: partial.slug,
    title: "A headline that is long enough",
    dek: "A researched summary that is long enough to stand in for the story.",
    date: partial.date ?? "2026-10-01",
    city: partial.city ?? "Hometown",
    country: "US",
    state: partial.state,
    category: "community",
    tags: partial.tags ?? ["neighbors"],
    sourceName: "Local Paper",
    sourceUrl: "https://example.com/source",
    image: "/images/stories/example.webp",
    imageAlt: "An example photo",
    howToHelp: [{ label: partial.label, url: partial.url, kind: partial.kind ?? "donate" }],
  };
}

function assertGivingTuesday(stories: Story[]) {
  if (isGivingTuesdaySeason("2026-10-26") || isGivingTuesdaySeason("2026-11-23")) {
    throw new Error("The Giving Tuesday banner should stay down before November 24, 2026.");
  }
  if (!isGivingTuesdaySeason("2026-11-24") || !isGivingTuesdaySeason("2026-12-01") || !isGivingTuesdaySeason("2026-12-02")) {
    throw new Error("The Giving Tuesday banner should run from November 24 through December 2, 2026.");
  }
  if (isGivingTuesdaySeason("2026-12-03") || isGivingTuesdaySeason("2027-11-24") || isGivingTuesdaySeason("2025-12-01")) {
    throw new Error("The Giving Tuesday banner window is only November 24 through December 2, 2026.");
  }
  if (organizationName("Denver Zoo") !== "Denver Zoo") throw new Error("A bare organization label should stay whole.");
  if (organizationName("Support the Denver Zoo") !== "Denver Zoo") {
    throw new Error("A support label should keep the organization named in that label.");
  }
  if (organizationName("Donate food to Community Harvest Food Bank") !== "Community Harvest Food Bank") {
    throw new Error("A donate-goods label should keep the organization named in that label.");
  }
  if (organizationName("Help Shoes That Fit provide new shoes") !== "Help Shoes That Fit provide new shoes") {
    throw new Error("A label with a leftover verb should stay whole.");
  }
  if (organizationName("Learn first aid with the American Red Cross") !== "Learn first aid with the American Red Cross") {
    throw new Error("A learn-more sentence should stay whole when it does not name an organization up front.");
  }
  if (freeActionOf({ kind: "volunteer", label: "Metro United Way" }) !== "volunteer") {
    throw new Error("A volunteer link should be marked as costing nothing.");
  }
  if (freeActionOf({ kind: "donate", label: "Donate food to Community Harvest Food Bank" }) !== "goods") {
    throw new Error("Donating food should be marked as goods.");
  }
  if (freeActionOf({ kind: "donate", label: "Give to the Lowcountry Food Bank" }) !== null) {
    throw new Error("A money gift should not be marked as donated goods.");
  }
  if (freeActionOf({ kind: "thank", label: "Florence Fire/EMS" }) !== "thanks") {
    throw new Error("A thank-you link should be marked as costing nothing.");
  }
  if (freeActionOf({ kind: "learn", label: "Denver Zoo" }) !== null) {
    throw new Error("A learn-more link should not be marked as costing nothing.");
  }
  if (freeActionOf({ kind: "learn", label: "See how to help next year's Book Share" }) !== null) {
    throw new Error("Book Share is a name in the label, not a share action.");
  }

  const animalStates = ["AL", "AK", "AZ", "AR", "CA", "CT"].map((state) =>
    givingFixture({
      slug: `animal-${state.toLowerCase()}`,
      state,
      label: `${state} Animal Shelter`,
      url: `https://example.org/${state.toLowerCase()}-shelter`,
      tags: ["dogs"],
    }),
  );
  const mixed = buildGivingGuide(
    [
      ...animalStates,
      givingFixture({
        slug: "nm-animals",
        state: "NM",
        label: "New Mexico Animal Shelter",
        url: "https://example.org/nm-animals",
        tags: ["dogs"],
        city: "Santa Fe",
      }),
      givingFixture({
        slug: "nm-veterans",
        state: "NM",
        label: "New Mexico Veterans House",
        url: "https://example.org/nm-veterans",
        tags: ["veterans"],
        city: "Santa Fe",
      }),
    ],
    [],
  );
  const nm = mixed.picks.find((pick) => pick.stateCode === "NM");
  if (nm?.slug !== "nm-veterans") {
    throw new Error(`A state with two equal links should prefer the less-used cause. Got ${nm?.slug ?? "nothing"}.`);
  }

  const shared = "https://www.redcross.org/cpr";
  const national = buildGivingGuide(
    [
      givingFixture({ slug: "al-rc", state: "AL", label: "American Red Cross", url: shared, kind: "learn", tags: ["first-responders"] }),
      givingFixture({ slug: "ak-rc", state: "AK", label: "American Red Cross", url: shared, kind: "learn", tags: ["first-responders"] }),
      givingFixture({ slug: "az-rc", state: "AZ", label: "American Red Cross", url: shared, kind: "learn", tags: ["first-responders"] }),
      givingFixture({ slug: "co-rc", state: "CO", label: "American Red Cross", url: shared, kind: "learn", tags: ["first-responders"] }),
      givingFixture({
        slug: "co-local",
        state: "CO",
        label: "Hometown Pantry",
        url: "https://hometownpantry.example/help",
        tags: ["food-banks"],
        city: "Denver",
      }),
    ],
    [],
  );
  const co = national.picks.find((pick) => pick.stateCode === "CO");
  if (co?.slug !== "co-local") {
    throw new Error(`A local donate link should beat a repeated national learn link. Got ${co?.slug ?? "nothing"}.`);
  }

  const pinned = buildGivingGuide(
    [
      givingFixture({ slug: "auto-pick", state: "WY", label: "Local Shelter", url: "https://example.org/auto", tags: ["dogs"], date: "2026-10-02" }),
      givingFixture({
        slug: "editor-pick",
        state: "WY",
        label: "Pinned Pantry",
        url: "https://example.org/pin",
        tags: ["food-banks"],
        date: "2026-01-01",
      }),
    ],
    [{ state: "WY", slug: "editor-pick" }],
  );
  const wy = pinned.picks.find((pick) => pick.stateCode === "WY");
  if (!wy || wy.slug !== "editor-pick" || !wy.pinned || wy.organization !== "Pinned Pantry") {
    throw new Error("An editor pin should replace the automatic pick.");
  }
  if (pinned.gaps.length !== STATES.length - 1) throw new Error("States without a story should be gap cards.");

  let missingPin = false;
  try {
    buildGivingGuide([givingFixture({ slug: "only-wy", state: "WY", label: "Wyoming Shelter", url: "https://example.org/wy" })], [
      { state: "WY", slug: "missing-story" },
    ]);
  } catch {
    missingPin = true;
  }
  if (!missingPin) throw new Error("A pin for a missing story should fail.");

  let badUrl = false;
  try {
    buildGivingGuide([givingFixture({ slug: "only-wy", state: "WY", label: "Wyoming Shelter", url: "https://example.org/wy" })], [
      { state: "WY", slug: "only-wy", url: "https://example.org/not-on-the-story" },
    ]);
  } catch {
    badUrl = true;
  }
  if (!badUrl) throw new Error("A pin URL that is not on the story should fail.");

  const guide = buildGivingGuide(stories, GIVING_TUESDAY_PINS);
  if (guide.picks.length + guide.gaps.length !== STATES.length) {
    throw new Error("Giving Tuesday should account for every state and Washington, D.C.");
  }
  const seen = new Set<string>();
  for (const pick of [...guide.picks, ...guide.alternates]) {
    if (seen.has(pick.stateCode) && guide.picks.includes(pick)) {
      throw new Error(`Two featured picks for ${pick.stateCode}.`);
    }
    const story = stories.find((item) => item.slug === pick.slug);
    if (!story || story.draft || story.country !== "US" || story.state !== pick.stateCode) {
      throw new Error(`${pick.stateCode} features ${pick.slug}, which is not a published story in that state.`);
    }
    const help = story.howToHelp.find((item) => item.url === pick.helpUrl && item.label === pick.helpLabel && item.kind === pick.helpKind);
    if (!help) throw new Error(`${pick.stateCode} features a how-to-help link that is not on ${pick.slug}.`);
    if (!pick.helpLabel.includes(pick.organization) || !pick.organization) {
      throw new Error(`${pick.stateCode} organization “${pick.organization}” is not taken from the help label.`);
    }
    if (pick.dek !== story.dek || pick.sourceName !== story.sourceName || pick.sourceUrl !== story.sourceUrl || pick.image !== story.image) {
      throw new Error(`${pick.stateCode} changed the story's summary, source, or photo.`);
    }
    if (pick.freeAction !== freeActionOf(help)) throw new Error(`${pick.stateCode} free-action label does not match the link.`);
    if (!pick.helpUrl.startsWith("https://")) throw new Error(`${pick.stateCode} help link is not https.`);
  }
  for (const pick of guide.picks) {
    if (seen.has(pick.stateCode)) throw new Error(`Two featured picks for ${pick.stateCode}.`);
    seen.add(pick.stateCode);
  }
  for (const gap of guide.gaps) {
    const available = stories.some((story) => !story.draft && story.country === "US" && story.state === gap.code && story.howToHelp.length > 0);
    if (available) throw new Error(`${gap.name} has a how-to-help link and should not be a gap.`);
  }
  const missing = guide.gaps.map((state) => state.code).join(", ");
  console.log(`Giving Tuesday: ${guide.picks.length} of ${STATES.length}. Missing: ${missing || "none"}.`);
}

function neighborFixture(partial: Partial<GoodNeighborSource> & Pick<GoodNeighborSource, "slug" | "title">): GoodNeighborSource {
  return {
    dek: "Neighbors gave their afternoon and built something kind for the block.",
    date: "2026-10-08",
    category: "heroes",
    tags: ["neighbors", "kindness"],
    ...partial,
  };
}

function sampleCaregiver(extra: Partial<CaregiverCandidate> & { slug: string; date: string }): CaregiverCandidate {
  const { tags, ...rest } = extra;
  return {
    title: "Neighbors opened a garden the block can share",
    dek: "The beds are in, and anyone on the block can pick what is ripe.",
    body: "Neighbors spent a morning putting in beds and a hose. The garden is open to the block.",
    city: "Denver",
    country: "US",
    state: "CO",
    category: "community",
    tags: tags ?? ["neighbors"],
    sourceName: "Local paper",
    image: "/images/stories/example.webp",
    imageAlt: "A garden bed on a city block",
    ...rest,
  };
}


function assertCaregiversAndPress() {
  const launch = launchWeekStart();
  const sunday = addDays(launch, 6);
  const gentle = sampleCaregiver({ slug: "garden", date: launch });
  if (caregiverBlockReason(gentle)) throw new Error("A neighbor garden should stay on the caregiver list.");
  if (caregiverHarmReason(gentle)) throw new Error("A neighbor garden should pass the harm filter.");

  const health = sampleCaregiver({
    slug: "clinic",
    date: launch,
    category: "health-tech",
    tags: ["public-health"],
    title: "A clinic opened a Saturday screening",
    dek: "Neighbors came for a check that the clinic already offers.",
    body: "The clinic opened its doors on a Saturday. Nurses answered questions and sent people home with a plan.",
  });
  if (caregiverBlockReason(health)) throw new Error("A health story should stay available for caregivers.");
  if (!tableTalkBlockReason(health as unknown as TableTalkStory)) throw new Error("Table talk still treats health-tech as illness. The caregiver list should not copy that rule.");

  const politics = sampleCaregiver({
    slug: "election",
    date: launch,
    body: "The garden opened after election night, which this list does not need.",
  });
  if (caregiverHarmReason(politics) !== "politics" && !caregiverHarmReason(politics)) {
    throw new Error("An election story should fail the caregiver filter.");
  }
  if (!tableTalkHarmReason(politics as unknown as TableTalkStory) || !caregiverBlockReason(politics)) {
    throw new Error("The caregiver filter should be at least as strict as the table-talk harm list.");
  }

  const senate = sampleCaregiver({
    slug: "senate",
    date: launch,
    body: "A senate hearing was not part of the afternoon.",
  });
  if (!kindnessBlockReason({ ...senate, alsoStates: [], body: senate.body, tags: [...senate.tags], draft: false }) || !caregiverHarmReason(senate)) {
    throw new Error("The caregiver filter should keep the World Kindness heavy-news words, including senate.");
  }

  const guns = sampleCaregiver({ slug: "guns", date: launch, body: "No guns were part of the afternoon." });
  if (tableTalkHarmReason(guns as unknown as TableTalkStory) !== "violence" || !caregiverHarmReason(guns)) {
    throw new Error("A gun story should fail the same violence rule as table talk.");
  }

  const strike = sampleCaregiver({ slug: "strike", date: launch, body: "An airstrike was not the event." });
  if (!caregiverHarmReason(strike)) throw new Error("Extra harm words from World Kindness Day should stay off the caregiver list.");

  const republic = sampleCaregiver({
    slug: "republic",
    date: launch,
    title: "A park opened in the Democratic Republic of the Congo",
    city: "Kinshasa",
    country: "CD",
    state: undefined,
    tags: ["parks"],
    category: "community",
  });
  if (caregiverHarmReason(republic)) throw new Error("Democratic Republic should not be read as politics.");

  const playground = sampleCaregiver({
    slug: "playground",
    date: launch,
    category: "heroes",
    tags: ["playgrounds"],
    kidFriendly: true,
    title: "A class built a playground the school can use",
  });
  if (!awkwardForCaregivers(playground) || caregiverBlockReason(playground) !== "kid-only") {
    throw new Error("A kid-only playground story should stay off the caregiver list.");
  }
  const dogs = sampleCaregiver({
    slug: "dogs",
    date: launch,
    category: "animals",
    tags: ["kids", "dogs"],
    kidFriendly: true,
  });
  if (awkwardForCaregivers(dogs) || caregiverBlockReason(dogs)) {
    throw new Error("A gentle animal story that also mentions kids should stay.");
  }

  const senior = sampleCaregiver({
    slug: "senior",
    date: addDays(launch, 1),
    category: "heroes",
    tags: ["seniors"],
    title: "Neighbors brought groceries to older residents",
  });
  const community = sampleCaregiver({ slug: "newer", date: addDays(launch, 2) });
  if (caregiverPreferenceScore(senior) <= caregiverPreferenceScore(community)) {
    throw new Error("A seniors story should outrank a newer community story.");
  }
  const ranked = buildCaregiverEditions([community, senior], { weeks: {} }, sunday);
  if (ranked.editions.length !== 1 || ranked.editions[0].stories[0]?.slug !== "senior") {
    throw new Error("Seniors stories should lead the week when they pass the filter.");
  }

  const home = sampleCaregiver({ slug: "home", date: launch });
  const older = [1, 2, 3, 4].map((days) => sampleCaregiver({ slug: `old-${days}`, date: addDays(launch, -days) }));
  const thin = buildCaregiverEditions([home, ...older], { weeks: {} }, sunday);
  if (thin.editions.length !== 1 || thin.editions[0].stories.length !== CAREGIVERS_EDITION_SIZE || !thin.editions[0].usedBacklog) {
    throw new Error("A thin week should fill five stories from the recent backlog.");
  }
  const thinSlugs = thin.editions[0].stories.map((story) => story.slug);
  if (new Set(thinSlugs).size !== thinSlugs.length || thinSlugs[0] !== "home") {
    throw new Error("A week should keep its own story first and should not repeat a slug.");
  }

  const blockedPin = buildCaregiverEditions([politics], { weeks: { [launch]: { include: ["election"], exclude: [] } } }, sunday);
  if (!blockedPin.pinErrors.length || blockedPin.editions.some((edition) => edition.stories.some((story) => story.slug === "election"))) {
    throw new Error("A pin cannot put a politics or violence story back on the list.");
  }

  const forced = buildCaregiverEditions([senior, community], { weeks: { [launch]: { include: ["newer"], exclude: ["senior"] } } }, sunday);
  const forcedSlugs = forced.editions[0]?.stories.map((story) => story.slug) ?? [];
  if (forced.pinErrors.length || !forcedSlugs.includes("newer") || forcedSlugs.includes("senior") || forcedSlugs[0] !== "newer") {
    throw new Error("An include should force a story in, and an exclude should keep it out.");
  }

  const kidPin = buildCaregiverEditions([playground, gentle], { weeks: { [launch]: { include: ["playground"], exclude: [] } } }, sunday);
  if (!kidPin.editions[0]?.stories.some((story) => story.slug === "playground") || !kidPin.editions[0].pinned.includes("playground")) {
    throw new Error("An editor include may keep a kid-only story. The harm filter still applies.");
  }

  if (buildCaregiverEditions([sampleCaregiver({ slug: "future", date: addDays(launch, 10) })], { weeks: {} }, sunday).editions.length) {
    throw new Error("A week that has not started should not be a caregiver edition.");
  }
  if (buildCaregiverEditions([gentle], { weeks: {} }, addDays(launch, -10)).editions.length) {
    throw new Error("A week before launch should not be a caregiver edition.");
  }

  const tuesday = addDays(launch, 1);
  for (const value of [
    { weeks: { [tuesday]: { include: [], exclude: [] } } },
    { weeks: { [launch]: { include: ["garden", "garden"], exclude: [] } } },
    { weeks: { [launch]: { include: ["garden"], exclude: ["garden"] } } },
  ]) {
    let threw = false;
    try {
      parseCaregiverPins(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Caregiver pins should reject ${JSON.stringify(value)}`);
  }
  if (Object.keys(parseCaregiverPins({ weeks: {} }).weeks).length !== 0) {
    throw new Error("An empty caregiver pin file should mean no pins.");
  }
  loadCaregiverPins();

  if (familyCaregiversMonthNote("2026-11-06")?.includes("National Family Caregivers Month") !== true) {
    throw new Error("November should mention National Family Caregivers Month.");
  }
  if (familyCaregiversMonthNote("2026-10-06") || familyCaregiversMonthNote("2026-12-01")) {
    throw new Error("The caregivers month line should stay off outside November.");
  }
  if (!CAREGIVERS_DESCRIPTION.toLowerCase().includes("group reading") || !CAREGIVER_ACTIVITY_NOTE.toLowerCase().includes("large-print")) {
    throw new Error("The caregiver copy should explain group reading and the large-print pairing.");
  }

  const text = caregiverEditionText(thin.editions[0]);
  if (!text.includes(home.title) || !text.includes(`/story/${home.slug}`) || !text.includes(LARGE_PRINT_PATH) || !text.includes(LIBRARIES_PATH)) {
    throw new Error("The copy-list text should include the stories and the large-print and libraries links.");
  }
  if (!text.includes(largePrintEditionPath(thin.editions[0].start))) {
    throw new Error("The copy-list text should include the weekly large-print path.");
  }

  const live = getCaregiverBuild();
  if (live.pinErrors.length) throw new Error(`Caregiver pins: ${live.pinErrors.join("; ")}`);
  if (!live.editions.length) throw new Error("The archive should produce at least one caregiver edition.");
  const prerender = editionsToPrerender();
  for (const edition of prerender) {
    if (edition.stories.length < 1 || edition.stories.length > Math.max(CAREGIVERS_EDITION_SIZE, edition.pinned.length)) {
      throw new Error(`${edition.path} has the wrong number of stories.`);
    }
    const slugs = edition.stories.map((story) => story.slug);
    if (new Set(slugs).size !== slugs.length) throw new Error(`${edition.path} repeats a story.`);
    if (edition.start !== weekStart(edition.start) || edition.path !== caregiverEditionPath(edition.start)) {
      throw new Error(`${edition.path} should be keyed to Monday.`);
    }
    if (!edition.lede.toLowerCase().includes("group reading")) throw new Error(`${edition.path} should say it is for group reading.`);
    for (const story of edition.stories) {
      if (caregiverHarmReason(story)) throw new Error(`${story.slug} failed the politics and violence filter.`);
      if (caregiverBlockReason(story) === "kid-only" && !edition.pinned.includes(story.slug)) {
        throw new Error(`${story.slug} is kid-only and was not pinned.`);
      }
    }
  }

  const homePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  const banner = fs.readFileSync(path.join(process.cwd(), "lib/homepage-banner.ts"), "utf8");
  if (homePage.toLowerCase().includes("caregiver") || banner.toLowerCase().includes("caregiver") || homePage.includes("Family Caregivers")) {
    throw new Error("Family Caregivers Month stays on /caregivers. Do not add a homepage banner.");
  }

  const indexPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/caregivers/page.tsx"), "utf8");
  const editionPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/caregivers/[start]/page.tsx"), "utf8");
  for (const page of [indexPage, editionPage]) {
    if (!page.includes("familyCaregiversMonthNote")) throw new Error("The caregivers pages should mention November only through the Denver month check.");
    if (!page.includes("LARGE_PRINT_PATH") || !page.includes("LIBRARIES_PATH")) throw new Error("Caregiver pages should link large print and libraries.");
    if (!page.includes("EmailSignup")) throw new Error("Caregiver pages should use the existing email signup.");
    if (!page.includes("siteConfig.editor.name")) throw new Error("The caregiver byline should use the public masthead.");
    if (page.includes("Jane ") || page.includes("By John")) throw new Error("Caregiver pages should not use a personal name.");
  }
  if (!editionPage.includes("CopyLink") || !editionPage.includes("PrintButton")) {
    throw new Error("A caregiver edition should be copyable and printable.");
  }

  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("CAREGIVERS_PATH")) throw new Error("The footer should link to caregivers.");
  if (!footer.includes("PRESS_PATH")) throw new Error("The footer should link to the press kit.");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("CAREGIVERS_PATH") || !indexNow.includes("PRESS_PATH") || !indexNow.includes("editionsToPrerender")) {
    throw new Error("IndexNow should ping the caregivers hub, its weeks, and the press kit.");
  }
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("data/caregivers-pins.json") || !guide.includes("npm run caregivers-gaps")) {
    throw new Error("ADDING_STORIES.md should explain caregiver pins.");
  }
  if (!fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8").includes("caregivers-gaps")) {
    throw new Error("package.json should expose caregivers-gaps.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(CAREGIVERS_PATH))) throw new Error("The sitemap should include /caregivers.");
  if (!urls.includes(absoluteUrl(PRESS_PATH))) throw new Error("The sitemap should include /press.");
  for (const edition of prerender) {
    if (!urls.includes(absoluteUrl(edition.path))) throw new Error(`${edition.path} should be in the sitemap.`);
  }

  const samples = getPressSamples();
  if (samples.length < 1 || samples.length > PRESS_SAMPLE_LIMIT) throw new Error("The press kit should list at most five sample stories.");
  let seenPlain = false;
  for (const story of samples) {
    if (!story.featured) seenPlain = true;
    else if (seenPlain) throw new Error("Featured press samples should come before other stories.");
  }
  const ordered = pressSamples([
    { slug: "plain", title: "Plain", date: "2026-11-01", featured: false },
    { slug: "old-feature", title: "Old", date: "2026-10-01", featured: true },
    { slug: "new-feature", title: "New", date: "2026-11-02", featured: true },
    { slug: "top", title: "Top", date: "2026-11-03", top5: 1 },
  ]);
  if (ordered.map((story) => story.slug).join(",") !== "new-feature,old-feature,top,plain") {
    throw new Error("Press samples should be newest featured stories, then Top 5, then the rest.");
  }

  const boilerplate = pressBoilerplate();
  for (const piece of [siteConfig.description, siteConfig.verification, siteConfig.editor.blurb, siteConfig.editor.name, siteConfig.owner.name, siteConfig.contactEmail, siteConfig.tagline]) {
    if (!boilerplate.includes(piece)) throw new Error("Press boilerplate should come from site config.");
  }
  if (/Jane |John Smith|founder/i.test(boilerplate)) throw new Error("Press boilerplate should not invent a person.");
  const facts = pressFacts();
  if (!facts.some((fact) => fact.detail === siteConfig.contactEmail)) throw new Error("Press facts should use the contact email.");
  if (!facts.some((fact) => fact.detail === siteConfig.owner.name)) throw new Error("Press facts should use the owner name.");
  if (!facts.some((fact) => fact.detail.includes("50 states") && fact.detail.includes("D.C."))) {
    throw new Error("Press facts should name all 50 states and Washington, D.C.");
  }
  if (!facts.some((fact) => /no politics/i.test(fact.detail))) throw new Error("Press facts should state the no-politics rule.");
  if (!facts.some((fact) => /original report/i.test(fact.detail))) throw new Error("Press facts should say every story links its source.");
  const labels: readonly string[] = PRESS_EDITORIAL_LINKS.map((link) => link.href);
  for (const href of ["/about", "/editorial-standards", "/corrections", "/feeds", "/sources"]) {
    if (!labels.includes(href)) throw new Error(`The press kit should link ${href}.`);
  }
  for (const logo of pressLogos()) {
    if (!logo.href.startsWith("/") || !logo.label) throw new Error("Every press logo needs a public path and a label.");
  }
  const markup = JSON.stringify(pressJsonLd(samples));
  if (markup.includes("NewsMediaOrganization")) {
    throw new Error("Press JSON-LD should point at the existing organization, not declare another one.");
  }
  if (!markup.includes(`${siteConfig.url}/#organization`) || !markup.includes("ItemList")) {
    throw new Error("Press JSON-LD should reference the organization and list sample stories.");
  }
  const pressPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/press/page.tsx"), "utf8");
  if (!pressPage.includes("socialLinks()")) throw new Error("The press page should list only filled-in social accounts.");
  if (!pressPage.includes("pressBoilerplate") || !pressPage.includes("siteConfig.editor.name") || !pressPage.includes("siteConfig.owner.name")) {
    throw new Error("The press page should use the public masthead and owner.");
  }
  if (pressPage.includes("Jane ") || pressPage.includes("By John") || /founder/i.test(pressPage)) {
    throw new Error("The press page should not name a person.");
  }
  const contact = fs.readFileSync(path.join(process.cwd(), "app/(site)/contact/page.tsx"), "utf8");
  if (!contact.includes('href="/press"')) throw new Error("The contact page should point journalists to the press kit.");

  const short = prerender.filter((edition) => edition.stories.length < CAREGIVERS_EDITION_SIZE).map((edition) => edition.start);
  console.log(`Caregivers: ${prerender.length} editions. Shorter than five: ${short.join(", ") || "none"}. Press samples: ${samples.length}.`);
}


function assertFamilyPuzzles() {
  assertHomeschoolPacks();
  assertWordSearches();
  const sitemapSource = fs.readFileSync(path.join(process.cwd(), "app/sitemap.ts"), "utf8");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  const kids = fs.readFileSync(path.join(process.cwd(), "app/(site)/kids/browse.tsx"), "utf8");
  const classroom = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/page.tsx"), "utf8");
  const classroomWeek = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/week/[start]/page.tsx"), "utf8");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  for (const file of [sitemapSource, footer, indexNow]) {
    if (!file.includes("HOMESCHOOL_INDEX_PATH") || !file.includes("WORD_SEARCH_INDEX_PATH")) {
      throw new Error("Homeschool and word search should be in the sitemap, footer, and IndexNow list.");
    }
  }
  if (!kids.includes("HOMESCHOOL_INDEX_PATH") || !kids.includes("WORD_SEARCH_INDEX_PATH")) {
    throw new Error("The kids page should link to homeschool and the word search.");
  }
  if (!classroom.includes("HOMESCHOOL_INDEX_PATH") || !classroom.includes("WORD_SEARCH_INDEX_PATH")) {
    throw new Error("The classroom index should link to homeschool and the word search.");
  }
  if (!classroomWeek.includes("/homeschool/week/") || !classroomWeek.includes("/word-search/")) {
    throw new Error("A classroom week should link to that week's homeschool pack and word search.");
  }
  if (home.includes("/homeschool") || home.includes("/word-search")) {
    throw new Error("The homepage should not grow a new banner for homeschool or word search.");
  }
}


function faithFixture(partial: Partial<FaithCandidate> & Pick<FaithCandidate, "slug" | "date">): FaithCandidate {
  return {
    title: `Neighbors helped in ${partial.slug}`,
    dek: "A short deck about neighbors who showed up with a free hour of help.",
    city: "Denver",
    country: "US",
    state: "CO",
    category: "community",
    tags: ["kindness", "neighbors"],
    sourceName: "The Denver Post",
    sourceUrl: "https://www.denverpost.com/example",
    image: "/images/stories/example.webp",
    imageAlt: "Neighbors outside a community hall",
    kidFriendly: true,
    kidSummary: "Neighbors in Denver spent a morning planting flowers for a block that asked for help. The work was free.",
    howToHelp: [{ label: "Volunteer with the neighborhood group", url: "https://example.org/volunteer", kind: "volunteer" }],
    ...partial,
  };
}


function assertFaithAndGift() {
  if (FAITH_INDEX_PATH !== "/faith") throw new Error("Faith bulletins should live at /faith.");
  if (!FAITH_INDEX_TITLE.toLowerCase().includes("faith communities")) {
    throw new Error("The faith index title should name faith communities.");
  }
  if (!FAITH_INDEX_DESCRIPTION.toLowerCase().includes("non-sectarian") || !FAITH_INDEX_DESCRIPTION.toLowerCase().includes("no scripture")) {
    throw new Error("The faith index description should stay non-sectarian.");
  }
  const matrix = qrMatrix(giftSignupUrl());
  if (matrix.length < 21 || matrix.length % 4 !== 1) throw new Error("QR matrix size is not a QR version size.");
  if (!matrix[0][0] || matrix[1][1] || !matrix[3][3]) throw new Error("QR finder pattern is missing.");
  if (matrix.some((row) => row.length !== matrix.length)) throw new Error("QR matrix should be square.");

  const crime = faithFixture({
    slug: "crime",
    date: "2026-10-07",
    kidSummary: "A neighbor reported a robbery and the police arrested someone the same day on that block.",
  });
  const sermon = faithFixture({
    slug: "sermon",
    date: "2026-10-07",
    title: "A sermon lifted the congregation",
    kidSummary: "The sermon quoted scripture and asked the room to pray before the weekly meal for neighbors.",
  });
  const science = faithFixture({
    slug: "lab",
    date: "2026-10-07",
    category: "science",
    tags: ["farming", "students"],
    kidSummary: "Students in a lab finished a small satellite test and wrote down what the sensor measured.",
  });
  const mealDrive = faithFixture({
    slug: "meals",
    date: "2026-10-07",
    category: "heroes",
    tags: ["food-banks", "kindness"],
    kidSummary: "Neighbors packed holiday meals for families who had asked for a box. The local paper reported the count.",
  });
  const illness = faithFixture({
    slug: "illness",
    date: "2026-10-07",
    tags: ["cancer-support"],
    kidSummary: "Neighbors brought meals to a family after a cancer diagnosis and stayed for the afternoon.",
  });
  if (isFaithStory(crime) || isFaithStory(sermon) || isFaithStory(science) || isFaithStory(illness)) {
    throw new Error("Faith bulletins should refuse crime, scripture, off-topic science, and illness stories.");
  }
  if (!isFaithStory(mealDrive)) throw new Error("A meal drive tagged as kindness should qualify even outside Community.");
  if (!faithTextBlocked("A wildfire evacuation followed the flood.")) {
    throw new Error("Disaster wording should stay out of a faith bulletin.");
  }
  const gentle = faithFixture({ slug: "gentle", date: "2026-10-07" });
  if (!isFaithStory(gentle)) throw new Error("A kid-friendly kindness story should qualify.");
  const donateOnly = faithFixture({
    slug: "donate-only",
    date: "2026-10-08",
    howToHelp: [{ label: "Give to the food pantry", url: "https://example.org/donate", kind: "donate" }],
    tags: ["food-banks"],
    category: "community",
  });
  const picked = selectFaithStories([
    gentle,
    donateOnly,
    faithFixture({ slug: "short", date: "2026-10-07", kidFriendly: false, kidSummary: undefined }),
  ]);
  if (picked.some((story) => story.slug === "short")) throw new Error("Stories that fail the filter should not fill a pack.");
  if (picked.length > FAITH_STORY_TARGET) throw new Error("A faith pack should stop at five stories.");
  const service = faithServiceIdea([donateOnly]);
  if (service.href.includes("example.org/donate") || !service.text.toLowerCase().includes(`donation to ${siteConfig.name.toLowerCase()}`)) {
    throw new Error("A donate-only story should become a free act and should say it does not ask this publication for money.");
  }
  if (service.text.toLowerCase().includes("send money")) throw new Error("The service idea should not solicit money.");
  const volunteer = faithServiceIdea([gentle, donateOnly]);
  if (volunteer.href !== "https://example.org/volunteer") throw new Error("A volunteer link should win over a donate link.");

  const early = buildFaithBulletins([faithFixture({ slug: "early", date: "2026-09-30" })], "2026-10-20");
  if (early.length) throw new Error("A week before launch should not be a faith bulletin.");
  const thin = buildFaithBulletins(
    [
      faithFixture({ slug: "one", date: "2026-10-05" }),
      faithFixture({ slug: "two", date: "2026-10-06", state: "UT", city: "Moab" }),
    ],
    "2026-10-20",
  );
  if (thin.length) throw new Error("Fewer than three gentle stories should not publish a bulletin page.");
  const week = buildFaithBulletins(
    [
      faithFixture({ slug: "mon", date: "2026-10-05", category: "animals", tags: ["dogs"], state: "UT", city: "Moab" }),
      faithFixture({ slug: "tue", date: "2026-10-06", category: "community", tags: ["libraries"], state: "NM", city: "Santa Fe" }),
      faithFixture({ slug: "wed", date: "2026-10-07", category: "community", tags: ["volunteers"], state: "CO", city: "Boulder" }),
      sermon,
    ],
    "2026-10-20",
  );
  if (week.length !== 2 || week[0].path !== "/faith/2026-10-05" || week[0].stories.some((story) => story.slug === "sermon")) {
    throw new Error("Faith weeks should use the Monday key and drop a story that mentions scripture.");
  }
  if (!week[1] || week[1].start !== "2026-10-19" || !week[1].inProgress || week[1].stories.length < FAITH_STORY_MIN) {
    throw new Error("An open week with no stories of its own should borrow at least three archive stories.");
  }
  if (week[0].stories.length < FAITH_STORY_MIN) throw new Error("A qualifying week should keep at least three stories.");
  if (!week[0].plainText.includes("The Denver Post") || !week[0].plainText.includes(siteConfig.name) || !week[0].html.includes("https://www.denverpost.com/example")) {
    throw new Error("Bulletin copy should credit the publication and the original outlet.");
  }
  if (week[0].html.includes("<script") || faithHtml(week[0]).includes("<script")) {
    throw new Error("Bulletin HTML should stay free of scripts.");
  }
  const nasty = faithFixture({
    slug: "markup",
    date: "2026-10-07",
    sourceName: "A & B <News>",
    kidSummary: "Neighbors fixed a ramp and the summary itself stays plain.",
  });
  const escaped = buildFaithBulletins([nasty, gentle, donateOnly], "2026-10-20")[0];
  if (!escaped || escaped.html.includes("<News>") || !escaped.html.includes("&lt;News&gt;")) {
    throw new Error("Bulletin HTML should escape outlet names.");
  }
  const prompts = faithPrompts("2026-10-05");
  if (prompts.length < 2 || prompts.length > 3 || prompts[0] !== "Who is a quiet helper in our community?") {
    throw new Error("Each bulletin should offer the shared quiet-helper prompt plus one or two more.");
  }
  if (prompts.some((prompt) => faithTextBlocked(prompt))) throw new Error("Discussion prompts should stay free of religious language.");
  if (faithGratitudeSeason("2026-11-25") || !faithGratitudeSeason("2026-11-26") || !faithGratitudeSeason("2026-12-31") || faithGratitudeSeason("2027-01-01")) {
    throw new Error("The gratitude note should run from Thanksgiving through December 31.");
  }
  const links = faithSeasonLinks();
  if (!links.some((link) => link.href === THANKS_PATH) || !links.some((link) => link.href === GIVING_TUESDAY_PATH)) {
    throw new Error("The seasonal note should link the thanks hub and Giving Tuesday.");
  }
  if (links.some((link) => link.href === "/advent" || link.href === "/thanks")) {
    throw new Error("The seasonal note should not link a route this repo does not serve.");
  }
  const markup = JSON.stringify(
    faithJsonLd({
      name: week[0].title,
      description: week[0].description,
      path: week[0].path,
      crumbs: [{ name: "Faith communities", path: FAITH_INDEX_PATH }],
      items: week[0].stories.map((story) => ({ name: story.title, path: `/story/${story.slug}` })),
    }),
  );
  if (!markup.includes("CollectionPage") || !markup.includes(siteConfig.editor.name) || markup.includes(siteConfig.owner.name)) {
    throw new Error("Faith schema should use the public masthead and a collection page.");
  }

  const live = getFaithBulletins();
  const today = mountainDay();
  const current = weekStart(today);
  const previous = addDays(current, -7);
  const currentPack = live.find((bulletin) => bulletin.start === current);
  const previousPack = live.find((bulletin) => bulletin.start === previous);
  if (!currentPack || currentPack.stories.length < FAITH_STORY_MIN) {
    throw new Error(`The current faith week ${current} should render with at least three archive stories.`);
  }
  if (!previousPack || previousPack.stories.length < FAITH_STORY_MIN) {
    throw new Error(`The previous faith week ${previous} should render with at least three archive stories.`);
  }
  for (const bulletin of live) {
    if (bulletin.prompts.some((prompt) => faithTextBlocked(prompt))) {
      throw new Error(`${bulletin.path} has a prompt that fails the faith filter.`);
    }
    if (bulletin.service.text.includes(`donation to ${siteConfig.name}`) === false) {
      throw new Error(`${bulletin.path} should say the service idea is not a donation to the publication.`);
    }
    if (bulletin.stories.some((story) => !isFaithStory(story))) {
      throw new Error(`${bulletin.path} includes a story that failed the filter.`);
    }
  }
  const rss = renderFaithRss(live);
  if (!rss.includes(FAITH_FEED_PATH) || !rss.includes("<item>") || rss.includes(`<link>${absoluteUrl(currentPack.path)}</link>`)) {
    throw new Error("The faith feed should list finished weeks and leave the open week out.");
  }
  if (!feedCatalog().some((group) => group.feeds.some((feed) => feed.path === FAITH_FEED_PATH))) {
    throw new Error("The feeds page should list the faith bulletin feed.");
  }

  if (GIFT_PATH !== "/gift") throw new Error("The gift page should live at /gift.");
  if (giftSeason("2026-11-19") || !giftSeason("2026-11-20") || !giftSeason("2026-12-31") || giftSeason("2027-01-01")) {
    throw new Error("Gift season copy should run from November 20 through December 31.");
  }
  const signup = giftSignupUrl();
  if (signup.includes("?") || signup.includes("utm_") || !signup.endsWith("/subscribe")) {
    throw new Error("The gift signup link should be the plain subscribe URL.");
  }
  const messages = giftMessages();
  if (messages.length < 3) throw new Error("The gift page should offer several notes.");
  for (const message of messages) {
    if (!message.body.includes(signup)) throw new Error(`${message.id} should include the signup URL.`);
    const mailto = giftMailto(message);
    const sms = giftSms(message);
    if (!mailto.startsWith("mailto:?subject=") || mailto.includes("mailto:?to") || /mailto:[^?]/.test(mailto)) {
      throw new Error(`${message.id} should open the reader's email app with no recipient.`);
    }
    if (!sms.startsWith("sms:?&body=") || /sms:\+?\d/.test(sms)) {
      throw new Error(`${message.id} should open a text with no phone number.`);
    }
    if (/\b(?:scriptures?|theolog|sermons?|bibles?|qurans?|torah|gospels?|worship|pray(?:ers?|ing|ed)?|jesus|allah|buddha|christs?)\b/i.test(message.body)) {
      throw new Error(`${message.id} should stay free of religious language.`);
    }
  }
  const giftMarkup = JSON.stringify(giftJsonLd({ name: "Gift the Good News", description: "A free gift.", path: GIFT_PATH }));
  if (!giftMarkup.includes("WebPage") || !giftMarkup.includes(siteConfig.editor.name)) {
    throw new Error("The gift page should publish WebPage schema with the public masthead.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(FAITH_INDEX_PATH)) || !urls.includes(absoluteUrl(currentPack.path)) || !urls.includes(absoluteUrl(previousPack.path))) {
    throw new Error("The sitemap should include /faith and the current and previous bulletins.");
  }
  if (!urls.includes(absoluteUrl(GIFT_PATH))) throw new Error("The sitemap should include /gift.");
  if (urls.some((url) => url.endsWith(FAITH_FEED_PATH))) throw new Error("The sitemap should not include the faith feed.");

  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("FAITH_INDEX_PATH") || !footer.includes("GIFT_PATH")) {
    throw new Error("The footer should link the faith bulletins and the gift page.");
  }
  const signupForm = fs.readFileSync(path.join(process.cwd(), "components/email-signup.tsx"), "utf8");
  if (!signupForm.includes("GIFT_PATH") || !signupForm.includes("Gift it to someone")) {
    throw new Error("The newsletter signup should link to the gift page.");
  }
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (home.includes("FAITH_INDEX_PATH") || home.includes("GIFT_PATH") || home.includes("faith-season") || home.includes("gift-sheet")) {
    throw new Error("The homepage should not gain a banner for these pages.");
  }
  const faithPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/faith/[start]/page.tsx"), "utf8");
  const giftPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/gift/page.tsx"), "utf8");
  for (const file of [faithPage, giftPage]) {
    if (!file.includes("siteConfig.editor.name")) throw new Error("New pages should use the public masthead.");
    if (file.includes("Jane ") || file.includes("By John")) throw new Error("New pages should not use a personal name.");
  }
  if (!faithPage.includes("CopyBlock") || !faithPage.includes("PrintButton") || !giftPage.includes("giftMailto") || !giftPage.includes("QrCode")) {
    throw new Error("The weekly bulletin and the gift page should keep their copy, print, and share tools.");
  }
  console.log(`Faith bulletins: ${live.length}. Current ${currentPack.path} (${currentPack.stories.length}). Previous ${previousPack.path} (${previousPack.stories.length}).`);
}


function sampleCoachStory(partial: Partial<CoachCandidate> & Pick<CoachCandidate, "slug" | "date">): CoachCandidate {
  return {
    title: `Youth team story ${partial.slug}`,
    dek: "Neighbors helped a youth team keep its season going.",
    city: "Denver",
    country: "US",
    state: "CO",
    category: "community",
    tags: ["youth-sports", "kids"],
    sourceName: "Local News",
    sourceUrl: "https://example.com/youth-report",
    image: `/images/stories/${partial.slug}.webp`,
    imageAlt: "A photo from the coaches pack",
    kidFriendly: true,
    kidSummary: "A classroom summary already on the story, long enough to read aloud to a team without adding any new fact.",
    kidQuestions: ["What did the people in this story do?", "How could a team try something kind this week?"],
    howToHelp: [{ label: "Thank the town rec department", url: "https://example.org/thanks", kind: "thank" }],
    ...partial,
  };
}


function assertCoachesAndHabit() {
  if (COACHES_INDEX_PATH !== "/coaches") throw new Error("The coaches index should live at /coaches.");
  if (!COACHES_INDEX_TITLE.toLowerCase().includes("coaches")) {
    throw new Error("The coaches index title should name coaches.");
  }
  if (!COACHES_INDEX_DESCRIPTION.toLowerCase().includes("team huddle")) {
    throw new Error("The coaches index description should name the Team Huddle.");
  }
  if (!COACHES_NOTE.includes("parent volunteer") || !COACHES_NOTE.includes("Do not add a player's name")) {
    throw new Error("The coach note should be a short how-to and should keep player names off shared posts.");
  }
  if (COACH_PROMPTS.length < 2 || COACH_PROMPTS.length > 3) throw new Error("Generic coach prompts should be 2 or 3 questions.");
  if (huddleSummary(sampleCoachStory({ slug: "sum", date: "2026-10-07" })).source !== "kidSummary") {
    throw new Error("A classroom summary should be the huddle text.");
  }
  const deckOnly = sampleCoachStory({ slug: "deck", date: "2026-10-07", kidSummary: undefined, kidQuestions: undefined, kidFriendly: false });
  const deckSummary = huddleSummary(deckOnly);
  if (deckSummary.source !== "dek" || deckSummary.text !== deckOnly.dek) {
    throw new Error("Without a classroom summary, the deck is the huddle text, unchanged.");
  }

  const blocked: [CoachCandidate, string][] = [
    [sampleCoachStory({ slug: "hurt", date: "2026-10-07", title: "A player was injured and then cheered on" }), "injury"],
    [sampleCoachStory({ slug: "cpr", date: "2026-10-07", dek: "A player went into cardiac arrest at practice and later recovered." }), "injury"],
    [sampleCoachStory({ slug: "loss", date: "2026-10-07", dek: "A coach died last winter and the team remembered him with a game." }), "death"],
    [sampleCoachStory({ slug: "bet", date: "2026-10-07", title: "The league banned betting on youth games" }), "gambling"],
    [sampleCoachStory({ slug: "scan", date: "2026-10-07", dek: "The club faced a scandal and then restarted its youth program." }), "scandal"],
    [sampleCoachStory({ slug: "force", date: "2026-10-07", body: "The report mentioned use of force at the stadium before the youth game resumed." }), "use-of-force"],
    [sampleCoachStory({ slug: "vote", date: "2026-10-07", title: "Players talked about the election" }), "politics"],
    [sampleCoachStory({ slug: "hit", date: "2026-10-07", dek: "The story described an assault near the field and then a cleanup." }), "violence"],
  ];
  for (const [story, reason] of blocked) {
    if (coachesBlockReason(story) !== reason) {
      throw new Error(`${story.slug} should be blocked as ${reason}, got ${coachesBlockReason(story) ?? "nothing"}.`);
    }
  }
  const cleared = sampleCoachStory({ slug: "safe", date: "2026-10-07", title: "No one was injured at the youth game" });
  if (coachesBlockReason(cleared)) throw new Error("A story that says no one was injured should stay available.");
  const phone = sampleCoachStory({
    slug: "phone",
    date: "2026-10-07",
    dek: "The coach's phone died and the youth team still started on time.",
  });
  if (coachesBlockReason(phone)) throw new Error("A phone that died is not a death story.");

  const kid = sampleCoachStory({ slug: "kid-sport", date: "2026-10-07" });
  const olderPlain = sampleCoachStory({
    slug: "newer-plain",
    date: "2026-10-08",
    kidFriendly: false,
    kidSummary: undefined,
    kidQuestions: undefined,
  });
  const pickedKid = buildCoachesPacks([olderPlain, kid], "2026-10-08")[0];
  if (pickedKid?.stories[0]?.story.slug !== "kid-sport") {
    throw new Error("A kid-friendly sports story should lead the huddle ahead of a newer story without classroom text.");
  }
  const kindness = sampleCoachStory({
    slug: "meal",
    date: "2026-10-08",
    tags: ["kindness", "kids"],
    title: "Neighbors shared a meal with students",
    dek: "Students and neighbors sat down together.",
  });
  const sports = sampleCoachStory({
    slug: "soccer",
    date: "2026-10-07",
    tags: ["youth-sports"],
    kidFriendly: false,
    kidSummary: undefined,
    kidQuestions: undefined,
    title: "The youth soccer team cheered for both sides",
    dek: "Players from both teams stayed after the game to cheer.",
  });
  const sportsFirst = buildCoachesPacks([kindness, sports], "2026-10-08")[0];
  if (sportsFirst?.stories[0]?.story.slug !== "soccer") {
    throw new Error("A youth-sports story should be the huddle ahead of a general kindness story.");
  }

  const weekStories = ["one", "two", "three", "four", "five"].map((slug, index) =>
    sampleCoachStory({ slug, date: addDays("2026-10-07", index) }),
  );
  const full = buildCoachesPacks(weekStories, "2026-10-11")[0];
  if (!full || full.stories.length !== COACHES_PACK_MAX || full.archiveCount !== 0) {
    throw new Error("A full week should stop at 5 stories from that week.");
  }
  const thin = buildCoachesPacks(
    [
      sampleCoachStory({ slug: "only", date: "2026-10-20" }),
      sampleCoachStory({ slug: "earlier-a", date: "2026-10-07" }),
      sampleCoachStory({ slug: "earlier-b", date: "2026-10-08" }),
    ],
    "2026-10-20",
  );
  const open = thin[thin.length - 1];
  if (!open || open.start !== "2026-10-19" || open.stories.length < 3 || open.archiveCount < 1) {
    throw new Error("A thin week should borrow archive stories so the page still has a huddle and more stories.");
  }
  if (!open.stories.some((card) => card.fromArchive) || !open.stories.some((card) => !card.fromArchive)) {
    throw new Error("A thin week should mark archive stories and keep the story from that week.");
  }
  if (thin[0]?.start !== launchWeekStart()) throw new Error("Coach packs should start at launch week.");
  const future = buildCoachesPacks([sampleCoachStory({ slug: "later", date: "2026-10-20" })], "2026-10-08");
  if (future.length !== 1 || future[0]?.stories.length !== 0) {
    throw new Error("A week that has not started should not be a page, and a future story should not fill the open week.");
  }
  const forward = buildCoachesPacks(weekStories, "2026-10-11")[0]?.stories.map((card) => card.story.slug).join(",");
  const backward = buildCoachesPacks([...weekStories].reverse(), "2026-10-11")[0]?.stories.map((card) => card.story.slug).join(",");
  if (!forward || forward !== backward) throw new Error("Coach selection should stay the same if the input order changes.");

  const excluded = buildCoachesPacks(weekStories, "2026-10-11", { exclude: ["one"], weeks: {} })[0];
  if (excluded?.stories.some((card) => card.story.slug === "one")) throw new Error("An excluded slug should stay off the week.");
  const pinned = buildCoachesPacks(weekStories, "2026-10-11", {
    exclude: [],
    weeks: { "2026-10-05": { huddle: "five", include: ["four"] } },
  })[0];
  if (pinned?.stories[0]?.story.slug !== "five" || pinned.stories[1]?.story.slug !== "four") {
    throw new Error("A pinned huddle and include list should lead the week in that order.");
  }
  const card = pinned?.stories[0];
  if (!card || card.summary !== card.story.kidSummary || card.questionSource !== "story") {
    throw new Error("Huddle text and questions should be copied from the story.");
  }
  if (!card.challenge.includes("Thank the town rec department")) {
    throw new Error("A thank-you link already on the story should be the team challenge.");
  }
  const donated = sampleCoachStory({
    slug: "gift",
    date: "2026-10-07",
    howToHelp: [{ label: "Send money to the club", url: "https://example.org/donate", kind: "donate" }],
    kidSummary: undefined,
    kidQuestions: undefined,
    kidFriendly: false,
  });
  const donationCard = buildCoachesPacks([donated], "2026-10-08")[0]?.stories[0];
  if (!donationCard || donationCard.challenge.includes("Send money") || !FREE_CHALLENGES.includes(donationCard.challenge as (typeof FREE_CHALLENGES)[number])) {
    throw new Error("A donate link should not become the free team challenge.");
  }
  if (donationCard.challenge !== freeChallenge("gift") || donationCard.questionSource !== "prompts") {
    throw new Error("Missing classroom questions should use the generic prompts, not new facts.");
  }
  if (donationCard.questions.join("|") !== COACH_PROMPTS.join("|")) {
    throw new Error("Generic prompts should be copied as written.");
  }

  const nasty = sampleCoachStory({ slug: "nasty", date: "2026-10-07", title: `Youth team <script>alert("x")</script>` });
  const nastyPack = buildCoachesPacks([nasty], "2026-10-08")[0];
  if (!nastyPack || nastyPack.html.includes("<script>") || !nastyPack.html.includes("&lt;script&gt;")) {
    throw new Error("The newsletter HTML should escape story titles.");
  }
  if (!nastyPack.plainText.includes(nasty.sourceName) || !nastyPack.plainText.includes(siteConfig.name) || !nastyPack.html.includes(siteConfig.name)) {
    throw new Error("The newsletter should credit the site and the original outlet.");
  }
  if (!nastyPack.plainText.includes(nasty.sourceUrl) || !nastyPack.html.includes(escapeHtml(nasty.sourceUrl))) {
    throw new Error("The newsletter should link the original report.");
  }

  const pinStory = sampleCoachStory({ slug: "pinned-hurt", date: "2026-10-07", title: "A player was injured" });
  const pinErrors = coachesPinErrors([pinStory], { exclude: [], weeks: { "2026-10-05": { huddle: "pinned-hurt", include: [] } } });
  if (!pinErrors.some((error) => error.includes("blocked"))) throw new Error("A blocked story cannot be pinned back on.");
  const missing = coachesPinErrors([], { exclude: ["missing-slug"], weeks: {} });
  if (!missing.some((error) => error.includes("missing-slug"))) throw new Error("An unknown exclude slug should fail.");
  const late = coachesPinErrors([sampleCoachStory({ slug: "late", date: "2026-10-20" })], {
    exclude: [],
    weeks: { "2026-10-05": { huddle: "late", include: [] } },
  });
  if (!late.some((error) => error.includes("after the week"))) throw new Error("A pin dated after the week should fail.");
  let threw = false;
  try {
    parseCoachesEditorConfig({ exclude: [], weeks: { "2026-10-06": {} } });
  } catch {
    threw = true;
  }
  if (!threw) throw new Error("A week key that is not a Monday should fail.");
  const loaded = loadCoachesEditorConfig();
  if (!Array.isArray(loaded.exclude) || typeof loaded.weeks !== "object") {
    throw new Error("data/coaches-pack.json should load.");
  }

  const today = mountainDay();
  const packs = getCoachesPacks();
  const launch = launchWeekStart();
  const current = weekStart(today);
  const expected: string[] = [];
  for (let cursor = launch; cursor <= current; cursor = addDays(cursor, 7)) expected.push(cursor);
  if (packs.map((pack) => pack.start).join(",") !== expected.join(",")) {
    throw new Error("Every Monday from launch through the open week should have a coaches page.");
  }
  const published = getPublishedStories();
  for (const pack of packs) {
    if (pack.path !== `/coaches/${pack.start}` || pack.start !== weekStart(pack.start)) {
      throw new Error(`${pack.path} should be keyed to Monday.`);
    }
    if (pack.stories.length > COACHES_PACK_MAX) throw new Error(`${pack.path} has more than 5 stories.`);
    if (pack.coachNote !== COACHES_NOTE) throw new Error(`${pack.path} is missing the coach note.`);
    if (pack.stories[0] && pack.stories[0].role !== "huddle") throw new Error(`${pack.path} should lead with the Team Huddle.`);
    const slugs = new Set<string>();
    for (const item of pack.stories) {
      if (slugs.has(item.story.slug)) throw new Error(`${pack.path} repeated ${item.story.slug}.`);
      slugs.add(item.story.slug);
      if (coachesBlockReason(item.story)) throw new Error(`${item.story.slug} is blocked and should not be in ${pack.path}.`);
      const summary = huddleSummary(item.story);
      if (item.summary !== summary.text) throw new Error(`${item.story.slug} huddle text is not the story field.`);
      if (item.questionSource === "story") {
        const onFile = item.story.kidQuestions ?? [];
        for (const question of item.questions) {
          if (!onFile.includes(question)) throw new Error(`${item.story.slug} gained a discussion question that is not on the story.`);
        }
      } else if (item.questions.join("|") !== COACH_PROMPTS.join("|")) {
        throw new Error(`${item.story.slug} should use the generic prompts.`);
      }
      const help = (item.story.howToHelp ?? []).find((link) => link.kind === "thank" || link.kind === "volunteer");
      if (help && !item.challenge.includes(help.label)) {
        throw new Error(`${item.story.slug} dropped its how-to-help label.`);
      }
      if (!help && !FREE_CHALLENGES.includes(item.challenge as (typeof FREE_CHALLENGES)[number])) {
        throw new Error(`${item.story.slug} challenge should be one of the free prompts.`);
      }
    }
    if (!pack.plainText.includes(siteConfig.name) || !pack.html.includes(escapeHtml(siteConfig.name))) {
      throw new Error(`${pack.path} should credit the publication.`);
    }
  }
  if (published.length && packs.every((pack) => pack.stories.length === 0)) {
    throw new Error("The coaches archive should find at least one matching story.");
  }

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(COACHES_INDEX_PATH))) throw new Error("The sitemap should include /coaches.");
  for (const pack of packs) {
    if (!urls.includes(absoluteUrl(pack.path))) throw new Error(`The sitemap should include ${pack.path}.`);
  }
  const markup = JSON.stringify(
    classroomJsonLd({
      name: packs[0]?.title ?? COACHES_INDEX_TITLE,
      description: COACHES_INDEX_DESCRIPTION,
      path: packs[0]?.path ?? COACHES_INDEX_PATH,
      crumbs: [{ name: "For coaches", path: COACHES_INDEX_PATH }],
      resources: (packs[0]?.stories ?? []).map((card) => ({ name: card.story.title, path: `/story/${card.story.slug}` })),
      learningResourceType: "lesson plan",
      educationalLevel: COACHES_LEVEL,
      educationalRole: "coach",
      timeRequired: "PT5M",
    }),
  );
  if (!markup.includes("LearningResource") || !markup.includes("coach") || !markup.includes(COACHES_LEVEL)) {
    throw new Error("A coaches page should be a LearningResource for coaches.");
  }

  const linked = [
    "components/footer.tsx",
    "app/(site)/kids/browse.tsx",
    "app/(site)/classroom/page.tsx",
    "app/(site)/classroom/week/[start]/page.tsx",
    "app/sitemap.ts",
    "scripts/indexnow.ts",
  ];
  for (const file of linked) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("COACHES_INDEX_PATH")) throw new Error(`${file} should link the coaches pages.`);
  }
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("data/coaches-pack.json") || !guide.includes('"huddle"')) {
    throw new Error("ADDING_STORIES.md should explain the coaches pins file.");
  }
  for (const file of ["app/(site)/coaches/page.tsx", "app/(site)/coaches/[start]/page.tsx"]) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (text.includes("Jane ") || text.includes("By John")) throw new Error(`${file} should use the public masthead.`);
    if (!text.includes("siteConfig.editor.name")) throw new Error(`${file} should credit the editorial team.`);
  }
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("StreakBadge")) throw new Error("The homepage should show the reading streak near the Top 5.");
  if (home.includes("CoachesBanner") || home.includes("coaches-banner")) {
    throw new Error("Coaches should not add a homepage banner.");
  }

  const sw = fs.readFileSync(path.join(process.cwd(), "public/sw.js"), "utf8");
  for (const needle of ["passThrough", "shouldCache", "web-stories", ".xml", "/embed", "cache: \"default\""]) {
    if (!sw.includes(needle)) throw new Error(`The service worker should keep ${needle} from being cached ahead of the network.`);
  }
  if (sw.includes("no-store")) throw new Error("The service worker should not bypass the HTTP cache.");
  const manifest = fs.readFileSync(path.join(process.cwd(), "app/manifest.ts"), "utf8");
  if (!manifest.includes("siteConfig.theme") || !manifest.includes('start_url: "/"') || !manifest.includes("SQUARE_LOGO")) {
    throw new Error("The manifest should use the site theme, the homepage, and the square logo.");
  }

  const first = nextStreak(undefined, "2026-10-07");
  if (first.record.count !== 1 || first.milestone) throw new Error("A first visit should be a 1-day streak.");
  const second = nextStreak(first.record, "2026-10-08");
  if (second.record.count !== 2 || second.milestone) throw new Error("The next Denver day should make it 2.");
  const third = nextStreak(second.record, "2026-10-09");
  if (third.record.count !== 3 || third.milestone !== 3) throw new Error("Day 3 should be a streak milestone.");
  const same = nextStreak(third.record, "2026-10-09");
  if (same.record.count !== 3 || same.milestone !== 3) throw new Error("Another visit the same day should not add a day.");
  const marked = nextStreak(markMilestone(third.record, 3), "2026-10-09");
  if (marked.milestone) throw new Error("A milestone should fire once.");
  const reset = nextStreak(marked.record, "2026-10-11");
  if (reset.record.count !== 1) throw new Error("A missed Denver day should start the streak over.");
  const now = Date.parse("2026-11-01T12:00:00Z");
  if (!installPromptDue(undefined, now)) throw new Error("A reader who has not seen the prompt should be eligible.");
  if (installPromptDue(now, now + 13 * 24 * 60 * 60 * 1000)) throw new Error("The install prompt should wait 14 days.");
  if (!installPromptDue(now, now + 14 * 24 * 60 * 60 * 1000)) throw new Error("The install prompt should be eligible again after 14 days.");
  for (const path of ["/kids/print", "/widgets", "/embed/latest", "/web-stories/2026-10-07", "/classroom/countdown", "/classroom/countdown/2026"]) {
    if (habitSurface(path)) throw new Error(`${path} should not show the install prompt.`);
  }
  for (const path of ["/", "/coaches", "/story/example"]) {
    if (!habitSurface(path)) throw new Error(`${path} should count as a reading visit.`);
  }
  const instant = new Date("2026-11-09T06:30:00Z");
  if (denverDay(instant) !== mountainDay(instant)) {
    throw new Error("The streak day should use the same Denver calendar as the edition week.");
  }

  const filled = packs.filter((pack) => pack.stories.length > 0).length;
  console.log(`Coaches packs: ${packs.length} since ${launch}. Weeks with a huddle: ${filled}.`);
}


function assertKudosAndStateDigest() {
  const published = getPublishedStories();
  const rescue = published.find((story) => story.slug === "bend-broken-top-rescue");
  const teachers = published.find((story) => story.slug === "aston-teacher-thanks");
  if (!rescue || !teachers) throw new Error("Expected the rescue and teacher stories used for kudos.");
  if (kudosBlockReason(rescue, [])) throw new Error(`A night rescue should stay eligible (${kudosBlockReason(rescue, [])}).`);
  if (!honoreeForStory(rescue).includes("search-and-rescue")) {
    throw new Error(`The rescue honoree should be the crew in the headline, got ${honoreeForStory(rescue)}.`);
  }
  if (honoreeForStory(rescue).includes("Jason")) throw new Error("A name in the body should not become the honoree.");
  if (!honoreeForStory(teachers).includes("teacher")) throw new Error("The teacher story should honor the teachers.");
  const named = {
    ...rescue,
    title: "Deschutes County Search and Rescue climbed all night",
    dek: "Deschutes County Search and Rescue reached the climber after 2 a.m.",
    howToHelp: [{ label: "Deschutes County Search and Rescue", url: "https://example.com/rescue", kind: "learn" as const }],
  };
  if (honoreeForStory(named) !== "Deschutes County Search and Rescue") {
    throw new Error("A group named in the headline should be the honoree.");
  }
  if (
    honoreeForStory({
      title: "A town gathered on a Saturday morning",
      dek: "People showed up with rakes and bags.",
      tags: [],
      howToHelp: [],
    }) !== KUDOS_FALLBACK_HONOREE
  ) {
    throw new Error("A story with no named helper should use the generic role.");
  }
  const safe = {
    ...rescue,
    title: "Firefighters saved a family and nobody was killed",
    dek: "The crew pulled them out and nobody was killed.",
    body: "The rescue ended before sunrise.",
  };
  if (kudosBlockReason(safe, [])) throw new Error("A rescue where nobody was killed should stay eligible.");
  const blocked: [string, Story][] = [
    ["shooting", { ...rescue, title: "Officers shot a suspect after a pursuit", dek: "Police shot and killed a suspect.", body: "The department described the use of force." }],
    ["politics", { ...rescue, title: "A political rally for a candidate", dek: "The election night party filled a lot.", body: "Partisan signs lined the sidewalk." }],
    ["death", { ...rescue, title: "The town mourned after a neighbor died", dek: "A funeral is planned for Friday.", body: "Friends gathered to remember him." }],
    ["crime victim", { ...rescue, title: "Neighbors helped a crime victim rebuild", dek: "The crew replaced a door.", body: "The crime victim is safe now." }],
  ];
  for (const [label, story] of blocked) {
    if (!kudosBlockReason(story, [])) throw new Error(`A ${label} story should not get a kudos card.`);
  }
  if (kudosBlockReason(rescue, [rescue.slug]) !== "editor-exclude") throw new Error("An editor exclude should remove a rescue.");
  if (kudosBlockReason({ ...rescue, draft: true }, []) !== "draft") throw new Error("A draft should not get a card.");
  parseKudosExclude({ exclude: [] });
  for (const value of [{ exclude: ["Not A Slug"] }, { exclude: ["dup", "dup"] }, { exclude: [], extra: true }]) {
    let failed = false;
    try {
      parseKudosExclude(value);
    } catch {
      failed = true;
    }
    if (!failed) throw new Error(`Kudos exclude config should reject ${JSON.stringify(value)}.`);
  }
  if (!kudosExcludeErrors([{ slug: "real" }], { exclude: ["missing-slug"] }).length) {
    throw new Error("An exclude slug that is not published should fail.");
  }
  const liveExclude = loadKudosExclude();
  const liveErrors = kudosExcludeErrors(published, liveExclude);
  if (liveErrors.length) throw new Error(`Kudos exclude list:\n- ${liveErrors.join("\n- ")}`);
  const eligible = filterKudos(published, liveExclude.exclude);
  if (!eligible.some((story) => story.slug === rescue.slug)) throw new Error("The rescue should be on the kudos list.");
  if (eligible.some((story) => liveExclude.exclude.includes(story.slug))) throw new Error("An excluded slug is still eligible.");

  const card = kudosCardText({
    headline: rescue.title,
    honoree: honoreeForStory(rescue),
    message: "Thank you.",
    storyUrl: absoluteUrl(`/story/${rescue.slug}`),
    siteName: "Example",
  });
  if (!card.includes("From:") || !card.includes("Shared via Example") || !card.startsWith("Good news kudos")) {
    throw new Error("The card text should include the honoree line, a blank From line, and the publication credit.");
  }
  const mail = kudosMailto(card, rescue.title);
  if (!mail.startsWith("mailto:?subject=") || /mailto:[^?]/.test(mail)) {
    throw new Error("Email share should open the reader's app with no recipient.");
  }
  if (!kudosSms(card).startsWith("sms:?&body=")) throw new Error("Text share should open the reader's app with no recipient.");

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.includes(absoluteUrl(KUDOS_PATH))) throw new Error("The sitemap should include the kudos hub.");
  if (urls.includes(absoluteUrl(kudosPath(rescue.slug)))) throw new Error("A thin kudos card should stay out of the sitemap.");
  const linked = [
    "components/footer.tsx",
    "components/kindness-links.tsx",
    "app/(site)/classroom/page.tsx",
    "app/(site)/classroom/week/[start]/page.tsx",
    "app/(site)/kindness-challenge/page.tsx",
    "app/(site)/kindness-challenge/[start]/page.tsx",
    "scripts/indexnow.ts",
  ];
  for (const file of linked) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("KUDOS_PATH")) throw new Error(`${file} should link the kudos hub.`);
  }
  const storyPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/story/[slug]/page.tsx"), "utf8");
  if (!storyPage.includes("Send a kudos card") || !storyPage.includes("kudosEligible")) {
    throw new Error("Eligible story pages should link to a kudos card.");
  }
  const cardPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/kudos/[slug]/page.tsx"), "utf8");
  if (!cardPage.includes("index: false") || !cardPage.includes("siteConfig.editor.name")) {
    throw new Error("Kudos card pages should be noindex and use the editorial byline.");
  }
  if (cardPage.includes("Jane ") || cardPage.includes("By John")) throw new Error("A kudos page should not use a personal name.");
  const hubPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/kudos/page.tsx"), "utf8");
  if (!hubPage.includes("KUDOS_CLASSROOM_NOTE") || !hubPage.includes("siteConfig.editor.name") || !hubPage.includes("EmailSignup")) {
    throw new Error("The kudos hub should include the classroom note, the masthead, and the newsletter form.");
  }
  if (KUDOS_CLASSROOM_NOTE.length < 80) throw new Error("The classroom note should tell students how to make a card.");
  const cardUi = fs.readFileSync(path.join(process.cwd(), "components/kudos-card.tsx"), "utf8");
  if (/\bfetch\s*\(/.test(cardUi) || cardUi.includes('from "fs"') || cardUi.includes('from "@/lib/kudos"')) {
    throw new Error("The kudos card should stay in the browser and not import the server module.");
  }
  for (const needle of ["window.print", "toBlob", "navigator.share", "kudosMailto", "kudosSms"]) {
    if (!cardUi.includes(needle)) throw new Error(`The kudos card should include ${needle}.`);
  }

  const plain = buttondownPayload("reader@example.com", "daily");
  if (plain.metadata || plain.tags.length !== 1 || plain.tags[0] !== "daily") {
    throw new Error("A signup with no state should send only the interest tag.");
  }
  const colorado = buttondownPayload("reader@example.com", "daily", "CO");
  if (colorado.tags.length !== 1 || colorado.tags[0] !== "daily" || colorado.metadata?.state !== "state-co") {
    throw new Error("A state preference should be Buttondown metadata state-co, beside the existing tag.");
  }
  if (buttondownPayload("reader@example.com", "membership", "DC").metadata?.state !== "state-dc") {
    throw new Error("DC should be metadata state-dc.");
  }
  if (buttondownPayload("reader@example.com", "teachers", "OUT").metadata?.state !== "state-outside-us") {
    throw new Error("Outside the US should be metadata state-outside-us.");
  }
  if (buttondownPayload("reader@example.com", "daily", "ZZ").metadata) {
    throw new Error("An unknown state should be dropped.");
  }
  if (parseStatePreference("co") !== "CO" || parseStatePreference("") !== undefined || parseStatePreference("nope") !== undefined) {
    throw new Error("State parsing should accept a USPS code and ignore a blank or unknown value.");
  }
  const beehiivPlain = beehiivPayload("reader@example.com", "daily");
  if (beehiivPlain.custom_fields.length !== 1 || beehiivPlain.custom_fields[0]?.value !== "daily") {
    throw new Error("Beehiiv without a state should keep the single interest field.");
  }
  const beehiivState = beehiivPayload("reader@example.com", "daily", "co");
  if (beehiivState.custom_fields[1]?.value !== "state-co") throw new Error("Beehiiv should add the state only when chosen.");
  const emailSource = fs.readFileSync(path.join(process.cwd(), "lib/email.ts"), "utf8");
  if (emailSource.includes("/v1/emails") || emailSource.includes("subscribers/{")) {
    throw new Error("Newsletter signup must not create or send an email.");
  }
  const signup = fs.readFileSync(path.join(process.cwd(), "components/email-signup.tsx"), "utf8");
  if (!signup.includes("Your state (optional)") || !signup.includes("Outside the US") || !signup.includes("...(state ? { state } : {})")) {
    throw new Error("The newsletter form should add an optional state and omit it when blank.");
  }
  const statePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/state/[slug]/browse.tsx"), "utf8");
  if (!statePage.includes("defaultState={state.code}")) throw new Error("A state page should preselect that state.");

  const week = "2026-10-21";
  const sample = (partial: Partial<Story> & Pick<Story, "slug" | "title" | "date" | "state">): Story => ({
    ...rescue,
    country: "US",
    draft: false,
    alsoStates: [],
    ...partial,
  });
  const weekStories = [
    sample({ slug: "co-one", title: "Neighbors in Denver opened a pantry", date: "2026-10-19", state: "CO" }),
    sample({ slug: "co-two", title: "Teachers in Boulder planted a garden", date: "2026-10-21", state: "CO" }),
    sample({ slug: "wy-shared", title: "A Wyoming crew crossed the state line", date: "2026-10-20", state: "WY", alsoStates: ["CO"] }),
    sample({ slug: "co-old", title: "An older Colorado story", date: "2026-10-12", state: "CO" }),
    sample({ slug: "co-draft", title: "A draft that should stay out", date: "2026-10-22", state: "CO", draft: true }),
    sample({ slug: "gb-story", title: "A story from another country", date: "2026-10-22", state: "CO", country: "GB" }),
  ];
  const digest = buildStateDigest(weekStories, "co", week);
  if (digest.start !== "2026-10-19" || digest.end !== "2026-10-25") throw new Error("The digest week should be Monday through Sunday.");
  if (digest.stories.length !== 3) throw new Error(`Colorado should have 3 stories that week, got ${digest.stories.length}.`);
  if (!digest.markdown.includes("Good news from Colorado") || !digest.markdown.includes("was not sent")) {
    throw new Error("The digest should name the state and say it was not sent.");
  }
  if (!digest.markdown.includes(absoluteUrl("/story/co-one"))) throw new Error("The digest should link back to the story.");
  if (digest.html.includes("<script>") || !digest.html.includes("&lt;")) {
    const tricky = buildStateDigest(
      [sample({ slug: "co-mark", title: "Neighbors <script> fixed a roof", date: "2026-10-19", state: "CO" })],
      "CO",
      week,
    );
    if (tricky.html.includes("<script>") || !tricky.html.includes("&lt;script&gt;")) {
      throw new Error("Digest HTML should escape story titles.");
    }
  }
  const coloradoRow = digest.coverage.find((row) => row.code === "CO");
  const wyomingRow = digest.coverage.find((row) => row.code === "WY");
  if (!coloradoRow || coloradoRow.count !== 3 || coloradoRow.enough !== (coloradoRow.count >= DIGEST_MIN_STORIES)) {
    throw new Error("Colorado should be marked as having enough stories.");
  }
  if (!wyomingRow || wyomingRow.count !== 1 || wyomingRow.enough) throw new Error("Wyoming should be listed and not enough.");
  if (digest.coverage.length !== 51) throw new Error("Coverage should include the 50 states and DC.");
  if (!parseDigestArgs(["--state", "co", "--week", week]).ok) throw new Error("The digest command should accept a lowercase state.");
  if (parseDigestArgs(["--state", "ZZ", "--week", week]).ok) throw new Error("An unknown state code should fail.");
  if (parseDigestArgs(["--state", "CO", "--week", "2026-02-31"]).ok) throw new Error("A fake date should fail.");
  if (parseDigestArgs(["--state", "CO", "--send"]).ok) throw new Error("The digest command should refuse a send flag.");
  for (const file of ["scripts/state-digest.ts", "lib/state-digest.ts"]) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (/\bfetch\s*\(|buttondown|nodemailer|\/v1\/emails/i.test(text)) {
      throw new Error(`${file} should only build files for a person to review.`);
    }
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "docs/kudos-and-state-newsletters.md"), "utf8");
  for (const needle of ["data/kudos-exclude.json", "newsletter:state-digest", "state-co", "/kudos", "index: false"]) {
    if (!docs.includes(needle)) throw new Error(`The docs should mention ${needle}.`);
  }
  console.log(`Kudos: ${eligible.length} eligible stories. State digest sample week has ${digest.stories.length} Colorado stories.`);
}

function sampleTeen(partial: Partial<TeenCandidate> & Pick<TeenCandidate, "slug" | "title" | "date">): TeenCandidate {
  return {
    dek: "Students at a high school spent the week on a free project their club could finish.",
    city: "Akron",
    country: "US",
    state: "OH",
    category: "community",
    tags: ["students", "kindness"],
    sourceName: "Ideastream",
    sourceUrl: "https://example.com/teen-story",
    image: "/images/stories/teen.webp",
    imageAlt: "Students carrying boxes of donations",
    body: "The students finished the project.",
    ...partial,
  };
}

function assertTeenHub() {
  if (TEENS_INDEX_PATH !== "/teens") throw new Error("The teen index should live at /teens.");
  if (SERVICE_HOURS_PATH !== "/service-hours") throw new Error("The service hours log should live at /service-hours.");
  if (!TEENS_INDEX_TITLE.toLowerCase().includes("good news for teens")) throw new Error("The teen index title should name teens.");
  if (TEENS_INDEX_DESCRIPTION.length < 40 || SERVICE_HOURS_DESCRIPTION.length < 40) {
    throw new Error("Teen and service-hours descriptions should say what the page is.");
  }
  if (TEEN_MOVES.length < 10 || TEEN_MOVES.length > 12) throw new Error("The club idea list should stay between 10 and 12 templates.");
  if (new Set(TEEN_MOVES.map((move) => move.id)).size !== TEEN_MOVES.length) throw new Error("Club idea ids should be unique.");
  for (const move of TEEN_MOVES) {
    if (move.detail.length < 40 || move.permission.length < 20) throw new Error(`${move.id} needs a step and a permission note.`);
  }

  const coats = sampleTeen({ slug: "coats", title: "High school students collected coats for neighbors", date: "2026-11-10" });
  const elementary = sampleTeen({
    slug: "elementary",
    title: "Students at an elementary school planted a garden",
    dek: "The class planted vegetables with a teacher.",
    date: "2026-11-10",
  });
  const highCountry = sampleTeen({
    slug: "high-country",
    title: "Alpine crayfish rescued after a High Country fire are heading home",
    dek: "Crews carried the animals back to the creek.",
    tags: ["wildlife-conservation"],
    date: "2026-11-10",
  });
  const caldera = sampleTeen({
    slug: "caldera",
    title: "Caldera High students turned leftover pumpkins into compost",
    dek: "Students spent a morning on the school field.",
    date: "2026-11-09",
  });
  const shooting = sampleTeen({
    slug: "shooting",
    title: "High school students collected coats after a shooting",
    date: "2026-11-10",
  });
  const clearInjury = sampleTeen({
    slug: "clear-injury",
    title: "High school students collected coats",
    dek: "No one was injured while they worked.",
    date: "2026-11-10",
  });
  if (!teenIdentity(coats) || !teenIdentity(caldera) || !teenIdentity(clearInjury)) {
    throw new Error("A high school service story should qualify.");
  }
  if (teenIdentity(elementary)) throw new Error("An elementary story should stay off the teen pages.");
  if (teenIdentity(highCountry)) throw new Error("High Country is not a high school.");
  if (teenIdentity(shooting) || teenBlockReason(shooting) !== "violence") throw new Error("A shooting story should be blocked.");
  for (const [slug, title, reason] of [
    ["crime", "High school students returned a stolen bike", "crime"],
    ["death", "High school students attended a funeral", "death"],
    ["politics", "High school students went to an election rally", "politics"],
    ["scandal", "High school students spoke about a scandal", "scandal"],
    ["gambling", "High school students held a casino night", "gambling"],
    ["substance", "High school students discussed vaping", "substance"],
    ["self-harm", "High school students talked about suicide", "self-harm"],
  ] as const) {
    const story = sampleTeen({ slug, title, date: "2026-11-10" });
    if (teenBlockReason(story) !== reason || teenIdentity(story)) {
      throw new Error(`${slug} should be blocked as ${reason}, got ${teenBlockReason(story) ?? "nothing"}.`);
    }
  }

  const older = sampleTeen({
    slug: "older-coats",
    title: "Teens in Dayton packed coats",
    date: "2026-10-20",
    tags: ["students", "kindness"],
  });
  const thin = buildTeenEditions([coats], emptyTeenEditorConfig(), "2026-11-12");
  const thinWeek = thin.editions.find((edition) => edition.start === "2026-11-09");
  if (!thinWeek || thinWeek.stories.some((pick) => pick.fromArchive)) {
    throw new Error("A one-story week with no earlier match should stay short and not invent an archive story.");
  }
  if (!thinWeek.shortPage || thinWeek.weekCount !== 1) throw new Error("A one-story week should say it is short.");
  const filled = buildTeenEditions([older, coats], emptyTeenEditorConfig(), "2026-11-12");
  const filledWeek = filled.editions.find((edition) => edition.start === "2026-11-09");
  if (!filledWeek || filledWeek.archiveCount !== 1 || filledWeek.stories.filter((pick) => pick.fromArchive)[0]?.story.slug !== "older-coats") {
    throw new Error("A thin week should borrow one labeled story from a recent week.");
  }
  if (filledWeek.stories.some((pick) => pick.fromArchive && weekStart(pick.story.date) >= filledWeek.start)) {
    throw new Error("Archive stories have to come from an earlier week.");
  }
  const many = Array.from({ length: 8 }, (_, index) =>
    sampleTeen({
      slug: `many-${index}`,
      title: `High school students built project ${index} for neighbors`,
      date: addDays("2026-11-09", index % 5),
    }),
  );
  const capped = buildTeenEditions(many, emptyTeenEditorConfig(), "2026-11-12").editions.find((edition) => edition.start === "2026-11-09");
  if (!capped || capped.stories.length !== TEEN_STORY_MAX || capped.archiveCount !== 0) {
    throw new Error("A full week should stop at six stories and skip the archive.");
  }
  const future = buildTeenEditions(
    [sampleTeen({ slug: "future", title: "High school students planted trees", date: "2026-11-16" })],
    emptyTeenEditorConfig(),
    "2026-11-12",
  );
  if (future.editions.some((edition) => edition.start > "2026-11-09")) throw new Error("A week that has not started should not be a teen page.");
  const early = buildTeenEditions(
    [sampleTeen({ slug: "early", title: "High school students planted trees", date: "2026-09-30" })],
    emptyTeenEditorConfig(),
    "2026-11-12",
  );
  if (early.editions.some((edition) => edition.stories.some((pick) => pick.story.slug === "early" && !pick.fromArchive))) {
    throw new Error("A story before launch should not open its own week.");
  }

  const pinned = buildTeenEditions([coats, elementary], { exclude: [], weeks: { "2026-11-09": ["elementary"] } }, "2026-11-12");
  const pinnedWeek = pinned.editions.find((edition) => edition.start === "2026-11-09");
  if (!pinnedWeek?.stories.some((pick) => pick.story.slug === "elementary" && pick.pinned)) {
    throw new Error("A pin should add a safe story the age filter would skip.");
  }
  const blockedPin = buildTeenEditions([shooting], { exclude: [], weeks: { "2026-11-09": ["shooting"] } }, "2026-11-12");
  if (!blockedPin.pinErrors.some((error) => error.includes("shooting") && error.includes("violence"))) {
    throw new Error("A pin that fails the safety filter should be an error.");
  }
  if (blockedPin.editions.some((edition) => edition.stories.some((pick) => pick.story.slug === "shooting"))) {
    throw new Error("A rejected pin should not publish the shooting story.");
  }
  const hidden = buildTeenEditions([coats], { exclude: ["coats"], weeks: {} }, "2026-11-12");
  if (hidden.editions.some((edition) => edition.stories.some((pick) => pick.story.slug === "coats"))) {
    throw new Error("An exclude slug should remove the story.");
  }
  const missing = buildTeenEditions([], { exclude: ["missing-slug"], weeks: { "2026-11-09": ["missing-slug"] } }, "2026-11-12");
  if (!missing.pinErrors.some((error) => error.includes("missing-slug"))) throw new Error("A missing pin slug should fail.");
  if (parseTeenEditorConfig({ exclude: [], weeks: {} }).exclude.length !== 0) throw new Error("An empty teen file should mean no pins.");
  for (const value of [{ exclude: ["Not A Slug"], weeks: {} }, { exclude: [], weeks: { "2026-11-10": ["coats"] } }, { extra: true }]) {
    let threw = false;
    try {
      parseTeenEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error("A bad teen editor file should fail.");
  }

  const moves = teenMoves([coats]);
  if (moves.length < 2 || moves.length > 3) throw new Error("Your move should offer 2 or 3 ideas.");
  const prompts = teenPrompts([coats]);
  if (prompts.length < 2 || prompts.length > 3) throw new Error("Advisory should have 2 or 3 prompts.");
  const markupWeek = filledWeek;
  if (!markupWeek.newsletterText.includes(markupWeek.stories[0].story.sourceName) || !markupWeek.newsletterText.includes(markupWeek.stories[0].story.sourceUrl)) {
    throw new Error("The newsletter should credit the original outlet and link to it.");
  }
  if (!markupWeek.newsletterText.includes(siteConfig.name) || !markupWeek.newsletterHtml.includes("/story/")) {
    throw new Error("The newsletter should credit this site and link back.");
  }
  const nasty = buildTeenEditions(
    [sampleTeen({ slug: "nasty", title: `Students <built> a "trap"`, date: "2026-11-10" })],
    emptyTeenEditorConfig(),
    "2026-11-12",
  ).editions.find((edition) => edition.stories.length);
  if (!nasty || nasty.newsletterHtml.includes("<built>") || !nasty.newsletterHtml.includes("&lt;built&gt;")) {
    throw new Error("Newsletter HTML should escape story text.");
  }
  if (markupWeek.archiveCount > 0 && !markupWeek.newsletterText.includes("From the recent archive")) {
    throw new Error("An archive story in the newsletter should be labeled.");
  }
  const schema = JSON.stringify(
    listingJsonLd({
      name: markupWeek.title,
      description: markupWeek.description,
      path: markupWeek.path,
      crumbs: [
        { name: "Today", path: "/" },
        { name: "Good News for Teens", path: TEENS_INDEX_PATH },
      ],
      stories: markupWeek.stories.map((pick) => pick.story),
    }),
  );
  if (!schema.includes("CollectionPage") || !schema.includes("ItemList") || !schema.includes("BreadcrumbList")) {
    throw new Error("A teen week should be a CollectionPage with an ItemList.");
  }
  const hoursSchema = JSON.stringify(
    webPageJsonLd({
      name: SERVICE_HOURS_TITLE,
      description: SERVICE_HOURS_DESCRIPTION,
      path: SERVICE_HOURS_PATH,
      crumbs: [
        { name: "Today", path: "/" },
        { name: "Service hours", path: SERVICE_HOURS_PATH },
      ],
    }),
  );
  if (!hoursSchema.includes("WebPage") || !hoursSchema.includes("BreadcrumbList")) {
    throw new Error("The service hours page should be a WebPage with breadcrumbs.");
  }

  const editions = getTeenEditions();
  const published = getPublishedStories();
  const bySlug = new Map(published.map((story) => [story.slug, story]));
  if (!editions.length) throw new Error("Launch week should have a teen page.");
  for (const edition of editions) {
    if (edition.start !== weekStart(edition.start) || edition.path !== `/teens/${edition.start}`) {
      throw new Error(`${edition.path} should be keyed to Monday.`);
    }
    if (edition.stories.length > TEEN_STORY_MAX) throw new Error(`${edition.path} has more than ${TEEN_STORY_MAX} stories.`);
    if (edition.moves.length < 2 || edition.moves.length > 3) throw new Error(`${edition.path} should have 2 or 3 club ideas.`);
    if (edition.prompts.length < 2 || edition.prompts.length > 3) throw new Error(`${edition.path} should have 2 or 3 prompts.`);
    if (edition.weekCount >= TEEN_STORY_MIN && edition.archiveCount !== 0) {
      throw new Error(`${edition.path} filled from the archive even though the week had enough stories.`);
    }
    for (const pick of edition.stories) {
      if (teenBlockReason(pick.story)) throw new Error(`${pick.story.slug} is blocked and still on ${edition.path}.`);
      if (!pick.pinned && !teenIdentity(pick.story)) throw new Error(`${pick.story.slug} is on ${edition.path} without a teen match.`);
      const live = bySlug.get(pick.story.slug);
      if (!live) throw new Error(`${pick.story.slug} on ${edition.path} is not published.`);
      if (pick.fromArchive && weekStart(live.date) >= edition.start) throw new Error(`${pick.story.slug} is labeled archive inside its own week.`);
      if (!pick.fromArchive && weekStart(live.date) !== edition.start) throw new Error(`${pick.story.slug} is not from ${edition.start}.`);
    }
    if (!edition.newsletterHtml.includes("&") && edition.stories.some((pick) => /[&<>"]/.test(pick.story.title + pick.story.dek))) {
      throw new Error(`${edition.path} newsletter should escape HTML.`);
    }
  }
  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(TEENS_INDEX_PATH)) || !urls.has(absoluteUrl(SERVICE_HOURS_PATH))) {
    throw new Error("The sitemap should include /teens and /service-hours.");
  }
  for (const edition of editions) {
    if (!urls.has(absoluteUrl(edition.path))) throw new Error(`The sitemap should include ${edition.path}.`);
  }
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  const kids = fs.readFileSync(path.join(process.cwd(), "app/(site)/kids/browse.tsx"), "utf8");
  const classroom = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/page.tsx"), "utf8");
  const kindness = fs.readFileSync(path.join(process.cwd(), "app/(site)/kindness-challenge/page.tsx"), "utf8");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  const hours = fs.readFileSync(path.join(process.cwd(), "app/(site)/service-hours/log.tsx"), "utf8");
  const hoursPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/service-hours/page.tsx"), "utf8");
  if (!footer.includes("TEENS_INDEX_PATH") || !footer.includes("SERVICE_HOURS_PATH")) {
    throw new Error("The footer should link the teen hub and the service hours log.");
  }
  if (!kids.includes('href="/teens"') || !classroom.includes('href="/teens"')) {
    throw new Error("Kids and classroom pages should link to Good News for Teens.");
  }
  if (!kindness.includes('href="/teens"') || !kindness.includes('href="/service-hours"')) {
    throw new Error("The kindness challenge should link to teens and service hours.");
  }
  if (!indexNow.includes("TEENS_INDEX_PATH") || !indexNow.includes("teensToPrerender")) {
    throw new Error("IndexNow should ping the teen pages.");
  }
  if (/type="email"|fetch\s*\(/.test(hours) || /type="email"|fetch\s*\(/.test(hoursPage)) {
    throw new Error("The service hours log should not collect email or send the form.");
  }
  if (!hours.includes("Clear my data") || !hours.includes("localStorage")) {
    throw new Error("The service hours log should stay in localStorage and offer a clear button.");
  }
  if (!hoursPage.includes("does not certify")) throw new Error("The service hours page should say this site does not certify hours.");
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("## Good News for Teens") || !docs.includes("data/teens.json") || !docs.includes("exclude")) {
    throw new Error("ADDING_STORIES.md should explain how teen stories are picked and how to pin or exclude them.");
  }
  const current = editions[editions.length - 1];
  const previous = editions[editions.length - 2];
  console.log(
    `Teen weeks: ${editions.length}. Current ${current?.start ?? "none"} has ${current?.weekCount ?? 0} this week and ${current?.archiveCount ?? 0} from the archive. Previous ${previous?.start ?? "none"} has ${previous?.weekCount ?? 0} this week and ${previous?.archiveCount ?? 0} from the archive.`,
  );
}

function breakRouteExists(href: string): boolean {
  if (/^\/quiz\/\d{4}-\d{2}-\d{2}$/.test(href)) {
    return fs.existsSync(path.join(process.cwd(), "app/(site)/quiz/[start]/page.tsx"));
  }
  const parts = href.split("/").filter(Boolean);
  return fs.existsSync(path.join(process.cwd(), "app/(site)", ...parts, "page.tsx"));
}

function assertBreakPack() {
  const thanksgiving = BREAK_EDITIONS.find((edition) => edition.slug === "thanksgiving-2026");
  const winter = BREAK_EDITIONS.find((edition) => edition.slug === "winter-2026");
  if (!thanksgiving || thanksgiving.start !== "2026-11-21" || thanksgiving.end !== "2026-11-29") {
    throw new Error("Thanksgiving 2026 should run Nov 21 through Nov 29.");
  }
  if (!winter || winter.start !== "2026-12-19" || winter.end !== "2027-01-04") {
    throw new Error("Winter 2026 should run Dec 19 through Jan 4.");
  }
  if (featuredBreakEdition("2026-11-13").slug !== "thanksgiving-2026") {
    throw new Error("On Nov 13 the break index should feature the upcoming Thanksgiving pack.");
  }
  if (editionStatus(thanksgiving, "2026-11-25") !== "current") throw new Error("Nov 25 should be inside Thanksgiving break.");
  if (featuredBreakEdition("2026-12-01").slug !== "winter-2026") throw new Error("Dec 1 should look ahead to winter break.");
  if (editionStatus(thanksgiving, "2026-12-01") !== "past") throw new Error("Thanksgiving should be past on Dec 1.");
  if (editionStatus(winter, "2026-12-25") !== "current") throw new Error("Dec 25 should be inside winter break.");
  if (featuredBreakEdition("2027-01-10").slug !== "winter-2026") throw new Error("After both breaks, the latest pack should stay up.");
  if (editionStatus(winter, "2027-01-10") !== "past") throw new Error("Winter break should be past on Jan 10.");

  const published = getPublishedStories();
  for (const edition of BREAK_EDITIONS) {
    const config = BREAK_PINS[edition.slug];
    if (!config) throw new Error(`Add a pins entry for ${edition.slug}.`);
    const selected = selectBreakStories(published, edition, config, "2026-11-13");
    if (selected.errors.length) throw new Error(selected.errors.join("; "));
    if (selected.stories.length < 5 || selected.stories.length > 7) {
      throw new Error(`${edition.slug} should pick 5 to 7 stories, got ${selected.stories.length}.`);
    }
    for (const story of selected.stories) {
      const reason = breakBlockReason(story);
      if (reason) throw new Error(`${story.slug} is in ${edition.slug} but blocked (${reason}).`);
      if (story.date > "2026-11-13") throw new Error(`${story.slug} is dated after the pack's as-of day.`);
    }
    const activities = activitiesForEdition(edition.slug);
    const hrefs = activities.map((activity) => activity.href);
    for (const banned of ["/word-search", "/starters", "/advent", "/homeschool"]) {
      if (hrefs.some((href) => href === banned || href.startsWith(`${banned}/`))) {
        throw new Error(`${edition.slug} links to ${banned}, which is not on main.`);
      }
    }
    if (edition.slug === "thanksgiving-2026" && !hrefs.includes(TABLE_TALK_PATH)) {
      throw new Error("The Thanksgiving pack should link Table Talk.");
    }
    if (edition.slug === "winter-2026" && hrefs.includes(TABLE_TALK_PATH)) {
      throw new Error("The winter pack should not link Table Talk.");
    }
    for (const activity of activities) {
      if (!breakRouteExists(activity.href)) throw new Error(`${activity.href} is linked from the break pack but has no page.`);
    }
  }

  const hoist = published.find((story) => story.slug === "las-vegas-hiker-hoist");
  if (hoist && !breakBlockReason(hoist)) throw new Error("A hiker hoist is a rescue, not a break-pack story.");
  const sample = published.find((story) => !breakBlockReason(story));
  if (!sample) throw new Error("Expected at least one classroom story to pass the break filter.");
  const blocked = selectBreakStories(
    [
      {
        ...sample,
        slug: "bad-shooting",
        date: "2026-11-13",
        title: "A shooting nearby",
        dek: "A shooting nearby kept people home.",
        body: "A shooting nearby kept people home while neighbors checked on one another and stayed in for the night.",
        kidSummary: "People heard a shooting nearby and stayed home. Neighbors checked on one another and read together until morning.",
      },
      sample,
    ],
    thanksgiving,
    { pins: ["bad-shooting"], exclude: [] },
    "2026-11-13",
  );
  if (!blocked.errors.some((error) => error.includes("blocked"))) throw new Error("A pin cannot bypass the break filter.");
  if (blocked.stories.some((story) => story.slug === "bad-shooting")) throw new Error("A blocked pin was still packed.");

  const bingo = resolvedBingoActs(published);
  if (bingo.errors.length) throw new Error(bingo.errors.join("; "));
  if (bingo.acts.length < 40) throw new Error(`Kindness Bingo should list at least 40 acts, got ${bingo.acts.length}.`);
  const inspired = bingo.acts.filter((act) => act.storyPath).length;
  if (inspired < 12 || inspired > 16) throw new Error(`About a third of bingo acts should name a story, got ${inspired} of ${bingo.acts.length}.`);
  const card = buildBingoCard(bingo.acts, 123);
  const again = buildBingoCard(bingo.acts, 123);
  if (JSON.stringify(card) !== JSON.stringify(again)) throw new Error("A bingo seed should rebuild the same card.");
  if (card.length !== 25 || card[12]?.kind !== "free") throw new Error("The bingo center should be free.");
  const actIds = card.flatMap((cell) => (cell.kind === "act" ? [cell.act.id] : []));
  if (new Set(actIds).size !== 24) throw new Error("A bingo card should use 24 different acts.");
  if (parseCardSeed("123") !== 123 || parseCardSeed("0") || parseCardSeed("1000000") || parseCardSeed("abc")) {
    throw new Error("Bingo card seeds should be whole numbers from 1 to 999999.");
  }

  const urls = sitemap().map((entry) => entry.url);
  for (const path of [BREAK_INDEX_PATH, BINGO_PATH, "/break/thanksgiving-2026", "/break/winter-2026"]) {
    if (!urls.some((url) => url.endsWith(path))) throw new Error(`The sitemap should include ${path}.`);
  }
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("BREAK_INDEX_PATH") || !footer.includes("BINGO_PATH")) {
    throw new Error("The footer should link the break pack and Kindness Bingo.");
  }
  const kids = fs.readFileSync(path.join(process.cwd(), "app/(site)/kids/browse.tsx"), "utf8");
  const kindness = fs.readFileSync(path.join(process.cwd(), "app/(site)/kindness-challenge/page.tsx"), "utf8");
  if (!kids.includes("BreakPromo") || !kindness.includes("BreakPromo")) {
    throw new Error("Kids and Kindness Challenge should show the break-pack card.");
  }
  for (const file of ["app/(site)/break/page.tsx", "app/(site)/break/[slug]/page.tsx", "app/(site)/kindness-bingo/page.tsx"]) {
    const page = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!page.includes("EmailSignup")) throw new Error(`${file} should use the newsletter signup.`);
    if (page.includes("Jane ") || page.includes("By John")) throw new Error(`${file} should use the public masthead, not a personal name.`);
  }
  const indexPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/break/page.tsx"), "utf8");
  if (!indexPage.includes("Denver")) throw new Error("The break index should say it follows Denver time.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (home.includes("BreakPromo") || home.includes("BREAK_INDEX_PATH")) {
    throw new Error("The homepage already rotates seasonal banners. Do not add a break-pack banner there.");
  }
  console.log(`Break packs: ${BREAK_EDITIONS.map((edition) => edition.slug).join(", ")}. Bingo acts ${bingo.acts.length}, inspired ${inspired}.`);
}

async function assertGoodNeighbor() {
  if (voteShareText("Example", "Ada") !== "I voted for Ada on Example") {
    throw new Error("The share line should say who the reader picked.");
  }
  if (!votingOpen("2026-10", "2026-10-01") || !votingOpen("2026-10", "2026-10-25")) {
    throw new Error("Voting should be open on the 1st through the 25th.");
  }
  if (votingOpen("2026-10", "2026-10-26") || votingOpen("2026-09", "2026-10-10")) {
    throw new Error("Voting should be closed after the 25th and for other months.");
  }
  if (badgeLabel("2026-10", ["2026-10"]) !== "Good Neighbor of October") {
    throw new Error("The badge should name the month.");
  }
  if (badgeLabel("2026-10", ["2026-10", "2027-10"]) !== "Good Neighbor of October 2026") {
    throw new Error("Two Octobers need the year on the badge.");
  }
  const nominees = [
    { slug: "ada", date: "2026-10-02" },
    { slug: "bea", date: "2026-10-03" },
  ];
  if (winnerSlug(nominees, { ada: 2, bea: 4 }, { open: true })) {
    throw new Error("A winner should wait until the window closes.");
  }
  if (winnerSlug(nominees, { ada: 1, bea: 3 }, { open: false }) !== "bea") {
    throw new Error("The higher tally should win.");
  }
  if (winnerSlug(nominees, { ada: 2, bea: 2 }, { open: false }) !== "ada") {
    throw new Error("A tie should go to the earlier story.");
  }
  if (winnerSlug(nominees, { ada: 4 }, { open: false, editorWinner: "bea" }) !== "bea") {
    throw new Error("An editor winner should replace the tally after the window closes.");
  }
  if (winnerSlug(nominees, {}, { open: false })) throw new Error("No votes should mean no winner.");

  const kind = neighborFixture({ slug: "ada", title: "A neighbor gave a free afternoon" });
  const duty = neighborFixture({
    slug: "duty",
    title: "Officers revived a baby",
    dek: "NYPD officers stepped in and the baby is breathing.",
    tags: ["police", "first-responders"],
  });
  const lab = neighborFixture({
    slug: "lab",
    title: "A campus lab shared a new result",
    dek: "The university gave the finding to the public.",
    category: "science",
    tags: ["medical-research"],
  });
  if (blockReason(kind)) throw new Error("A neighbor giving time should be eligible.");
  if (!blockReason(duty)) throw new Error("An on-duty rescue should stay off the ballot.");
  if (!blockReason(lab)) throw new Error("A lab result should stay off the ballot.");
  const pool = [kind, duty, lab, neighborFixture({ slug: "bea", title: "A student donated stuffed animals", dek: "The student gave them away for free." })];
  const auto = selectNominees(pool, "2026-10");
  if (auto.some((item) => item.slug === "duty" || item.slug === "lab")) {
    throw new Error("Duty and institution stories should not be auto-picked.");
  }
  const pinned = selectNominees(pool, "2026-10", { "2026-10": { pin: ["lab"], exclude: ["ada"] } });
  if (pinned[0]?.slug !== "lab" || pinned.some((item) => item.slug === "ada")) {
    throw new Error("Pin should lead, and exclude should remove a story.");
  }
  const crowd = Array.from({ length: 15 }, (_, index) =>
    neighborFixture({
      slug: `meal-${index}`,
      title: `A neighbor gave meal ${index} away`,
      dek: "The neighbor gave the free meal to a family on the block.",
      date: `2026-10-${String((index % 27) + 1).padStart(2, "0")}`,
    }),
  );
  const capped = selectNominees(crowd, "2026-10");
  if (capped.length < 8 || capped.length > 12) {
    throw new Error(`A full month should land between 8 and 12 nominees, got ${capped.length}.`);
  }

  const overrides = loadGoodNeighborOverrides();
  const live = selectNominees(getPublishedStories(), "2026-10", overrides);
  if (live.length < 8 || live.length > 12) {
    throw new Error(`October 2026 should have 8 to 12 nominees, got ${live.length}: ${live.map((item) => item.slug).join(", ")}`);
  }
  for (const nominee of live) {
    if (!nominee.date.startsWith("2026-10")) throw new Error(`${nominee.slug} is outside October.`);
    if (!nominee.pinned && blockReason(nominee)) {
      throw new Error(`${nominee.slug} is on the ballot but blocked (${blockReason(nominee)}).`);
    }
  }
  if (!live.some((nominee) => nominee.kidSummary)) {
    throw new Error("October should include a nominee with a read-aloud summary.");
  }
  console.log(`Good Neighbor 2026-10: ${live.map((item) => item.slug).join(", ")}`);

  if (voteMode() !== "off") throw new Error("Shared votes should be off unless the flag is fully set.");
  const parsed = countsFromRedis(["ada", "2", "nope", "0", "bea", 3]);
  if (parsed.ada !== 2 || parsed.bea !== 3 || parsed.nope) throw new Error("Redis totals should keep positive integer counts only.");
  const ip = "203.0.113.44";
  const hashed = requestIpHash(new Request("https://example.com/api/good-neighbor", { headers: { "x-forwarded-for": ip } }));
  if (hashed.includes(ip) || !/^[a-f0-9]{64}$/.test(hashed)) {
    throw new Error("The rate-limit key should be a hash, not the raw address.");
  }

  const previous = {
    flag: process.env.GOOD_NEIGHBOR_VOTES,
    salt: process.env.GOOD_NEIGHBOR_IP_SALT,
    file: process.env.GOOD_NEIGHBOR_VOTE_FILE,
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gn-"));
  const file = path.join(dir, "votes.json");
  const voter = "11111111-1111-4111-8111-111111111111";
  try {
    process.env.GOOD_NEIGHBOR_VOTES = "file";
    process.env.GOOD_NEIGHBOR_IP_SALT = "test-salt-0123456789";
    process.env.GOOD_NEIGHBOR_VOTE_FILE = file;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    if (voteMode() !== "file") throw new Error("A file store with a salt should turn shared votes on.");
    const first = await castFileVote({
      month: "2026-10",
      slug: "ada",
      voterId: voter,
      nomineeSlugs: ["ada", "bea"],
      open: true,
    });
    if (!first.ok || first.duplicate || first.counts.ada !== 1) throw new Error("The first vote should count once.");
    const again = await castFileVote({
      month: "2026-10",
      slug: "bea",
      voterId: voter,
      nomineeSlugs: ["ada", "bea"],
      open: true,
    });
    if (!again.ok || !again.duplicate || again.choice !== "ada" || again.counts.ada !== 1 || again.counts.bea) {
      throw new Error("A second vote from the same browser should keep the first choice.");
    }
    const closed = await castFileVote({
      month: "2026-10",
      slug: "bea",
      voterId: "22222222-2222-4222-8222-222222222222",
      nomineeSlugs: ["ada", "bea"],
      open: false,
    });
    if (closed.ok || closed.status !== 403) throw new Error("A closed month should reject a vote.");
    const raw = fs.readFileSync(file, "utf8");
    if (raw.includes(voter) || raw.includes(ip)) throw new Error("The vote file should not store a voter id or an IP address.");

    process.env.GOOD_NEIGHBOR_VOTES = "upstash";
    delete process.env.UPSTASH_REDIS_REST_URL;
    if (voteMode() !== "off") throw new Error("Upstash without a URL should stay on the cheer fallback.");
  } finally {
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
    fs.rmSync(dir, { recursive: true, force: true });
  }

  if (voteMode() !== "off") throw new Error("The vote flag should be restored after the store test.");
  const honeypot = await POST(
    new Request("http://localhost:3000/api/good-neighbor", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "http://localhost:3000", "x-forwarded-for": ip },
      body: JSON.stringify({ month: "2026-10", slug: "ada", voterId: voter, company: "spam" }),
    }),
  );
  const honeypotBody = (await honeypot.json()) as { ignored?: boolean };
  if (!honeypot.ok || !honeypotBody.ignored) throw new Error("A filled honeypot should be ignored.");
  const missing = await GET(new Request(`http://localhost:3000/api/good-neighbor?month=1999-01`, { headers: { "x-forwarded-for": "203.0.113.45" } }));
  if (missing.status !== 404) throw new Error("An unknown month should 404.");
  const evil = await POST(
    new Request("http://localhost:3000/api/good-neighbor", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.example", "x-forwarded-for": "203.0.113.46" },
      body: JSON.stringify({ month: "2026-10", slug: "ada", voterId: voter }),
    }),
  );
  if (evil.status !== 403) throw new Error("A cross-origin vote should be refused.");
  const totals = await GET(new Request("http://localhost:3000/api/good-neighbor?month=2026-10", { headers: { "x-forwarded-for": ip } }));
  const totalsText = await totals.text();
  if (!totals.ok || totalsText.includes(ip) || totalsText.includes(voter)) {
    throw new Error("Vote totals should not echo an address or a voter id.");
  }
  const payload = JSON.parse(totalsText) as { enabled?: boolean; counts?: unknown; winner?: unknown };
  if (payload.enabled !== false || payload.winner) throw new Error("With storage off, October should not publish a winner.");
}


function assertGoodNewsMap() {
  if (MAP_WINDOW_DAYS !== 30) throw new Error("The Good News Map window is 30 days.");
  if (!inMapWindow("2026-10-01", "2026-10-30") || inMapWindow("2026-09-30", "2026-10-30") || inMapWindow("2026-10-31", "2026-10-30")) {
    throw new Error("The map window should include today and the 29 days before it.");
  }
  if (mapShapeCodes().length !== 51) throw new Error("The map should draw every state and Washington, D.C.");
  const denver = geocodeUsPlace("CO", "Denver");
  if (denver.precision !== "city" || Math.abs(denver.lat - 39.76) > 0.05 || Math.abs(denver.lng + 104.88) > 0.05) {
    throw new Error(`Denver should match the census place. Got ${denver.precision} ${denver.lat}, ${denver.lng}.`);
  }
  if (!stateContains("CO", denver.lat, denver.lng) || stateContains("WY", denver.lat, denver.lng)) {
    throw new Error("Denver's coordinates should fall in Colorado only.");
  }
  const denverPoint = projectToState("CO", denver.lat, denver.lng);
  if (denverPoint.clamped || denverPoint.x < 250 || denverPoint.x > 400 || denverPoint.y < 200 || denverPoint.y > 340) {
    throw new Error(`Denver should sit on Colorado. Got ${denverPoint.x}, ${denverPoint.y}, clamped ${denverPoint.clamped}.`);
  }
  if (geocodeUsPlace("AK", "Juneau").precision !== "city") throw new Error("Juneau should match a census place.");
  if (geocodeUsPlace("HI", "Honolulu").precision !== "city") throw new Error("Honolulu should match the urban Honolulu census place.");
  if (geocodeUsPlace("NY", "Staten Island").precision !== "city") throw new Error("Staten Island should match Richmond County.");
  const missing = geocodeUsPlace("CO", "Not A Real City");
  if (missing.precision !== "state") throw new Error("An unknown city should be placed on the state.");
  const given = geocodeUsPlace("CO", "Not A Real City", { latitude: 39.7, longitude: -105 });
  if (given.precision !== "given" || given.lat !== 39.7) throw new Error("Story coordinates should override the city lookup.");

  const paired = storySchema.safeParse(minimalStory({ state: "OH", latitude: 41.08, longitude: -81.52 }));
  if (!paired.success) throw new Error(`Akron coordinates should pass. ${paired.success ? "" : paired.error.issues.map((issue) => issue.message).join("; ")}`);
  if (storySchema.safeParse(minimalStory({ state: "OH", latitude: 41.08 })).success) {
    throw new Error("Latitude without longitude should fail.");
  }
  if (storySchema.safeParse(minimalStory({ state: "OH", latitude: 39.74, longitude: -104.99 })).success) {
    throw new Error("Coordinates outside the story's state should fail.");
  }
  if (storySchema.safeParse(minimalStory({ country: "JP", city: "Osaka", latitude: 34.69, longitude: 135.5 })).success) {
    throw new Error("Coordinates on a story outside the United States should fail.");
  }

  const places = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/us-places.json"), "utf8")) as {
    places: Record<string, Record<string, [number, number]>>;
  };
  let indexed = 0;
  for (const [code, bucket] of Object.entries(places.places)) {
    for (const [key, point] of Object.entries(bucket)) {
      indexed += 1;
      if (!stateContains(code, point[0], point[1])) throw new Error(`${code} ${key} is outside its state box.`);
    }
  }
  if (indexed < 30_000) throw new Error("The census place list looks empty.");

  const published = getPublishedStories();
  let matched = 0;
  let domestic = 0;
  for (const story of published) {
    if (story.country !== "US" || !story.state) continue;
    domestic += 1;
    if (geocodeUsPlace(story.state, story.city).precision === "city") matched += 1;
  }
  if (domestic && matched / domestic < 0.95) {
    throw new Error(`Only ${matched} of ${domestic} U.S. stories matched a city.`);
  }

  const latest = published.find((story) => story.country === "US")?.date;
  if (!latest) throw new Error("The map needs a United States story.");
  const board = goodNewsMap(published, latest);
  if (board.states.length !== STATES.length) throw new Error("The map list should include every state.");
  if (board.start !== addDays(latest, -29)) throw new Error("The map start should be 29 days before the latest U.S. story.");
  const listed = new Map<string, number>();
  for (const state of board.states) {
    if (state.href !== `/state/${state.slug}`) throw new Error(`${state.name} should link to its state page.`);
    for (const place of state.places) {
      for (const story of place.stories) {
        listed.set(story.slug, (listed.get(story.slug) ?? 0) + 1);
        if (!story.title || !story.category) throw new Error(`${story.slug} is missing a title or category.`);
      }
    }
  }
  for (const story of published) {
    if (story.country !== "US" || !story.state) continue;
    const count = listed.get(story.slug) ?? 0;
    const expected = inMapWindow(story.date, latest) ? 1 : 0;
    if (count !== expected) throw new Error(`${story.slug} should appear ${expected} time on the map, not ${count}.`);
  }
  for (const pin of board.pins) {
    if (pin.x < 0 || pin.y < 0 || pin.x > MAP_VIEWBOX.width || pin.y > MAP_VIEWBOX.height) {
      throw new Error(`A pin is outside the map (${pin.x}, ${pin.y}).`);
    }
    if (!pin.href.startsWith("#newsmap-")) throw new Error("A pin should jump to the text list.");
  }
  if (board.storyCount && !board.svg.includes('id="newsmap"')) throw new Error("The map svg should be marked for this page.");
  if (board.storyCount && !board.svg.includes("map-pin")) throw new Error("The map should include a place dot.");
  if (!board.svg.includes('href="/state/colorado"')) throw new Error("Each state shape should keep its state-page link.");

  const linked = [
    "components/footer.tsx",
    "components/header.tsx",
    "components/local-explorer.tsx",
    "app/(site)/state/[slug]/browse.tsx",
    "app/(site)/kids/browse.tsx",
    "app/(site)/local/page.tsx",
    "app/sitemap.ts",
    "scripts/indexnow.ts",
    "app/(site)/map/page.tsx",
  ];
  for (const file of linked) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("GOOD_NEWS_MAP_PATH")) throw new Error(`${file} should link the Good News Map.`);
  }
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("## Good News Map") || !guide.includes("`latitude`") || !guide.includes("`longitude`")) {
    throw new Error("ADDING_STORIES.md should explain the map and the optional coordinates.");
  }
}

function assertGoodNewsCalendar() {
  if (CALENDAR_HUBS.veterans.path !== VETERANS_DAY_PATH) throw new Error("Calendar veterans hub drifted.");
  if (CALENDAR_HUBS.responders.path !== FIRST_RESPONDERS_DAY_PATH) throw new Error("Calendar responders hub drifted.");
  if (CALENDAR_HUBS.giving.path !== GIVING_TUESDAY_PATH) throw new Error("Calendar giving hub drifted.");
  if (CALENDAR_HUBS.thanks.path !== THANKS_PATH) throw new Error("Calendar thanks hub drifted.");
  if (CALENDAR_HUBS["table-talk"].path !== TABLE_TALK_PATH) throw new Error("Calendar table-talk hub drifted.");
  if (CALENDAR_HUBS.kindness.path !== KINDNESS_INDEX_PATH) throw new Error("Calendar kindness hub drifted.");
  if (CALENDAR_HUBS["world-kindness"].path !== WORLD_KINDNESS_PATH) throw new Error("Calendar world-kindness hub drifted.");
  if (CALENDAR_HUBS.neighbor.path !== "/good-neighbor") throw new Error("Calendar neighbor hub drifted.");
  const kindnessOnCalendar = getObservancePage("world-kindness-day", "2026-10-31");
  if (!kindnessOnCalendar?.hubs.some((hub) => hub.path === WORLD_KINDNESS_PATH)) {
    throw new Error("The calendar page for World Kindness Day should link the hub.");
  }

  const view = getCalendarView("2026-10-31");
  if (view.windowEnd !== "2027-10-31") throw new Error(`Calendar window should end 2027-10-31, got ${view.windowEnd}.`);
  const kindness = view.bySlug.get("world-kindness-day");
  if (!kindness || kindness.start !== "2026-11-13") throw new Error("World Kindness Day should next fall on 2026-11-13.");
  const veterans = view.bySlug.get("veterans-day");
  if (!veterans || veterans.start !== "2026-11-11") throw new Error("Veterans Day should next fall on 2026-11-11.");
  const giving = view.bySlug.get("giving-tuesday");
  if (!giving || giving.start !== "2026-12-01") throw new Error("GivingTuesday should next fall on 2026-12-01.");
  if (view.upcoming.some((item) => item.end < "2026-10-31" || item.start > view.windowEnd)) {
    throw new Error("The calendar index should keep the next 12 months only.");
  }
  if (view.upcoming[0]?.observance.slug !== "veterans-day") {
    throw new Error(`On 2026-10-31 the first observance should be Veterans Day, got ${view.upcoming[0]?.observance.slug ?? "nothing"}.`);
  }
  for (const item of view.upcoming) {
    if (item.stories.length > 4) throw new Error(`${item.observance.slug} shows more than 4 stories.`);
    if (item.indexable !== item.stories.length >= 2) throw new Error(`${item.observance.slug} index flag does not match its story count.`);
    const slugs = new Set(item.stories.map((story) => story.slug));
    if (slugs.size !== item.stories.length) throw new Error(`${item.observance.slug} repeated a story.`);
  }

  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(CALENDAR_PATH))) throw new Error("The sitemap should include /calendar.");
  if (urls.has(absoluteUrl(CALENDAR_ICS_PATH))) throw new Error("The sitemap should not include the calendar file.");
  for (const item of view.upcoming) {
    const listed = urls.has(absoluteUrl(item.path));
    if (listed !== item.indexable) {
      throw new Error(`${item.path} is ${item.indexable ? "indexable" : "thin"} but the sitemap disagrees (${item.stories.length} stories).`);
    }
  }

  const ics = buildIcs("2026-10-31", new Date("2026-10-31T18:00:00Z"));
  if (!ics.startsWith("BEGIN:VCALENDAR") || !ics.includes("END:VCALENDAR")) throw new Error("The calendar file should be an iCalendar document.");
  if (!ics.includes("DTSTART;VALUE=DATE:20261111")) throw new Error("The calendar file should include Veterans Day 2026.");
  if (!ics.includes("DTSTART;VALUE=DATE:20261113")) throw new Error("The calendar file should include World Kindness Day 2026.");
  if (ics.includes("DTSTART;VALUE=DATE:20251028")) throw new Error("The calendar file should not include a past First Responders Day.");
  if (!ics.includes(`@${siteConfig.domain}`)) throw new Error("Calendar event ids should use the site domain.");

  const linked = [
    "components/footer.tsx",
    "components/header.tsx",
    "components/coming-up.tsx",
    "app/(site)/kids/browse.tsx",
    "scripts/indexnow.ts",
  ];
  for (const file of linked) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("CALENDAR_PATH")) throw new Error(`${file} should link the Good News Calendar.`);
  }
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  const heroAt = home.indexOf("<Hero");
  const comingAt = home.indexOf("<ComingUp");
  if (heroAt < 0 || comingAt < heroAt) throw new Error("Coming up should sit below the Story of the Day.");
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("## Good News Calendar") || !guide.includes("data/good-news-calendar.ts")) {
    throw new Error("ADDING_STORIES.md should explain how to add an observance.");
  }
  const observancePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/calendar/[slug]/page.tsx"), "utf8");
  if (!observancePage.includes("index: false") || !observancePage.includes("EmailSignup")) {
    throw new Error("Observance pages should noindex thin pages and reuse the newsletter signup.");
  }
  const thin = view.upcoming.filter((item) => !item.indexable).length;
  const ready = view.upcoming.length - thin;
  console.log(`Good News Calendar: ${view.upcoming.length} observances in the next 12 months, ${ready} indexable, ${thin} still thin.`);
}

function talkStory(extra: Partial<TableTalkStory> = {}): TableTalkStory {
  return {
    slug: "hope-supper",
    title: "Neighbors in Hope shared a free supper",
    dek: "People in town set an extra place and passed the bread.",
    body: "The meal was free and anyone could sit down.",
    date: "2026-10-01",
    city: "Hope",
    country: "US",
    state: "AR",
    category: "community",
    tags: ["kindness", "neighbors", "community-meals"],
    sourceName: "Local Paper",
    kidFriendly: true,
    kidSummary: "Neighbors in Hope, Arkansas, set an extra place at a free supper. Anyone in town could sit down and eat.",
    ...extra,
  };
}

function assertTableTalk() {
  if (thanksgivingIso(2026) !== "2026-11-26") throw new Error("Thanksgiving 2026 is Thursday, November 26.");
  if (thanksgivingIso(2027) !== "2027-11-25") throw new Error("Thanksgiving 2027 is Thursday, November 25.");
  if (
    HOME_TABLE_TALK_WINDOW.start !== TABLE_TALK_BANNER_WINDOW.start ||
    HOME_TABLE_TALK_WINDOW.end !== TABLE_TALK_BANNER_WINDOW.end ||
    HOME_TABLE_TALK_WINDOW.timeZone !== TABLE_TALK_BANNER_WINDOW.timeZone
  ) {
    throw new Error("The homepage banner copy of the Table Talk window drifted.");
  }
  if (!tableTalkBannerVisible(new Date("2026-11-16T07:30:00Z")) || !tableTalkBannerVisible(new Date("2027-11-27T18:00:00Z"))) {
    throw new Error("Table Talk should be eligible November 16 through November 27, America/Denver, every year.");
  }
  if (tableTalkBannerVisible(new Date("2026-11-16T06:30:00Z")) || tableTalkBannerVisible(new Date("2026-11-28T07:30:00Z")) || tableTalkBannerVisible(new Date(NaN))) {
    throw new Error("Table Talk should stay ineligible outside November 16 through November 27.");
  }
  if (TABLE_TALK_SHARE.length > 200) throw new Error("The Table Talk share text should stay short enough to post.");
  if (GRATITUDE_ROUND.length < 3 || CLASSROOM_NOTE.length < 80) throw new Error("The gratitude round and classroom note should stay on the page.");

  const blocked: [string, TableTalkStory][] = [
    ["politics", talkStory({ body: "The supper followed a campaign rally and election night." })],
    ["shooting", talkStory({ body: "A shooting was reported across town before the supper." })],
    ["use-of-force", talkStory({ body: "An officer used force on the way to the supper." })],
    ["crime", talkStory({ title: "A guest was arrested after the supper" })],
    ["disaster-deaths", talkStory({ body: "The hurricane killed three people before neighbors cooked." })],
    ["illness", talkStory({ kidSummary: "Neighbors held a supper for a family facing cancer. The meal was free." })],
    ["illness", talkStory({ tags: ["cancer-support", "kindness"] })],
    ["death", talkStory({ dek: "A neighbor died the week of the supper." })],
  ];
  for (const [id, story] of blocked) {
    const reason = tableTalkBlockReason(story);
    if (reason !== id) throw new Error(`Expected ${story.slug} to be blocked as ${id}, got ${reason ?? "nothing"}.`);
  }
  const allowed = [
    talkStory({ body: "The menu is filed at the Library of Congress." }),
    talkStory({ body: "A guest grew up in the Democratic Republic of the Congo." }),
    talkStory({ body: "Medics treated cardiac arrest and the guest sat up." }),
    talkStory({ body: "The flood trapped a driver and nobody was hurt." }),
    talkStory({ body: "A native tree nearly died out, then neighbors planted more." }),
    talkStory({ body: "The town counted the ballots for its favorite tree." }),
    talkStory({ title: "Neighbors took a shot at a free supper" }),
  ];
  for (const story of allowed) {
    const reason = tableTalkBlockReason(story);
    if (reason) throw new Error(`Table Talk blocked a safe story as ${reason}: ${story.title}`);
  }

  const excerpt = tableTalkExcerpt("The sky was gray that morning. Then neighbors gave a free supper to anyone who came. A third sentence stays off the card.");
  if (!excerpt?.includes("gave a free supper") || excerpt.includes("third sentence")) {
    throw new Error(`The card should keep the outcome and drop the extra sentence. Got: ${excerpt}`);
  }
  const dr = tableTalkExcerpt("Dr. Kim thanked the class. U.S. students wrote cards.");
  if (!dr?.startsWith("Dr. Kim")) throw new Error("Abbreviations should not split a sentence.");

  for (const value of [{ pins: ["Not A Slug"], exclude: [] }, { pins: ["dup", "dup"], exclude: [] }, { pins: [], exclude: [], extra: true }]) {
    let threw = false;
    try {
      parseTableTalkEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Table Talk config should reject ${JSON.stringify(value)}`);
  }
  if (parseTableTalkEditorConfig({ pins: [], exclude: [] }).pins.length !== 0) {
    throw new Error("An empty editor file should keep both lists.");
  }

  const safe = talkStory();
  const violent = talkStory({ slug: "bad-shooting", body: "A shooting nearby kept people home." });
  const missing = buildTableTalkDeck([safe], { pins: ["missing-slug"], exclude: ["also-missing"] });
  if (missing.pinErrors.length < 2) throw new Error(`Expected pin errors for missing slugs, got ${missing.pinErrors.join(" | ")}`);
  const blockedPin = buildTableTalkDeck([safe, violent], { pins: ["bad-shooting"], exclude: [] });
  if (!blockedPin.pinErrors.some((error) => error.includes("blocked"))) throw new Error("A pin cannot bypass the content filter.");
  if (blockedPin.cards.some((card) => card.story.slug === "bad-shooting")) throw new Error("A blocked pin was still dealt.");
  const both = buildTableTalkDeck([safe], { pins: ["hope-supper"], exclude: ["hope-supper"] });
  if (!both.pinErrors.some((error) => error.includes("excluded"))) throw new Error("A slug cannot be pinned and excluded.");
  const pinned = buildTableTalkDeck([safe], { pins: ["hope-supper"], exclude: [] });
  if (pinned.pinErrors.length || pinned.cards[0]?.story.slug !== "hope-supper" || !pinned.cards[0]?.pinned) {
    throw new Error("A clean pin should lead the deck.");
  }
  const prompts = tableTalkQuestions(pinned.cards[0]!.lane);
  if (!prompts.includes(pinned.cards[0]!.question)) throw new Error("The question should be a generic prompt.");

  const live = tableTalkDeck();
  if (live.pinErrors.length) throw new Error(`Table Talk config: ${live.pinErrors.join("; ")}`);
  if (live.cards.length < TABLE_TALK_MIN || live.cards.length > TABLE_TALK_MAX) {
    throw new Error(`Table Talk should deal ${TABLE_TALK_MIN} to ${TABLE_TALK_MAX} cards, got ${live.cards.length}.`);
  }
  const lanes = new Map<string, number>();
  const states = new Set<string>();
  const countries = new Set<string>();
  for (const card of live.cards) {
    lanes.set(card.lane, (lanes.get(card.lane) ?? 0) + 1);
    if (tableTalkBlockReason(card.story)) throw new Error(`${card.story.slug} is on the table but matches the content filter.`);
    const source = card.story.kidSummary?.replace(/\s+/g, " ").trim() ?? "";
    if (!source.includes(card.summary)) throw new Error(`${card.story.slug} summary is not a verbatim classroom excerpt.`);
    const sentences = splitTableTalkSentences(card.summary).length;
    if (sentences < 1 || sentences > 2) throw new Error(`${card.story.slug} summary should be one or two sentences.`);
    if (!tableTalkQuestions(card.lane).includes(card.question)) throw new Error(`${card.story.slug} question is not a generic prompt.`);
    if (card.story.country === "US" && card.story.state) states.add(card.story.state);
    if (card.story.country !== "US") countries.add(card.story.country);
  }
  for (const lane of ["states", "kids", "animals", "responders", "veterans", "world"]) {
    if ((lanes.get(lane) ?? 0) < 3) throw new Error(`Table Talk needs at least 3 ${lane} cards, got ${lanes.get(lane) ?? 0}.`);
  }
  if (states.size < 8) throw new Error(`Table Talk should cover at least 8 states, got ${states.size}.`);
  if (countries.size < 3) throw new Error(`Table Talk should cover at least 3 countries, got ${countries.size}.`);

  const thanksgiving = getObservancePage("thanksgiving", "2026-10-01");
  if (!thanksgiving?.hubs.some((hub) => hub.path === TABLE_TALK_PATH) || !thanksgiving.hubs.some((hub) => hub.path === THANKS_PATH)) {
    throw new Error("The Thanksgiving calendar entry should link Table Talk and 50 States of Thanks.");
  }
  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(TABLE_TALK_PATH))) throw new Error("The sitemap should include Table Talk.");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("TABLE_TALK_PATH")) throw new Error("IndexNow should ping Table Talk.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("TableTalkBanner")) throw new Error("The homepage should mount the Table Talk banner.");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("TABLE_TALK_PATH")) throw new Error("The footer should link Table Talk.");
  const thanksPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/50-states-of-thanks/page.tsx"), "utf8");
  if (!thanksPage.includes("TABLE_TALK_PATH")) throw new Error("50 States of Thanks should link Table Talk.");
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/table-talk/page.tsx"), "utf8");
  for (const needle of ["THANKS_PATH", "EmailSignup", "ShareButtons", "listingJsonLd", "HowTo", "GRATITUDE_ROUND", "CLASSROOM_NOTE", "siteConfig.editor.name"]) {
    if (!page.includes(needle)) throw new Error(`The Table Talk page is missing ${needle}.`);
  }
  if (page.includes("Jane ") || page.includes("By John")) throw new Error("The Table Talk page should use the public masthead, not a personal name.");
  console.log(
    `Table Talk: ${live.cards.length} cards. States ${lanes.get("states")}, kids ${lanes.get("kids")}, animals ${lanes.get("animals")}, responders ${lanes.get("responders")}, veterans ${lanes.get("veterans")}, world ${lanes.get("world")}.`,
  );
}

function assertLlms() {
  const text = renderLlmsTxt();
  if (!text.startsWith(`# ${siteConfig.name}\n`)) throw new Error("llms.txt should start with the site name.");
  const quotes = text.split("\n").filter((line) => line.startsWith("> "));
  if (quotes.length !== 1) throw new Error("llms.txt summary should be one paragraph.");
  for (const heading of ["## Latest", "## Classroom & families", "## About & standards", "## Feeds"]) {
    if (!text.includes(`${heading}\n`)) throw new Error(`llms.txt is missing ${heading}.`);
  }
  for (const path of [
    "/",
    "/kids",
    "/heroes",
    "/first-responders-day",
    "/world",
    "/local",
    "/map",
    "/topics",
    "/about",
    "/editorial-standards",
    "/corrections",
    "/sources",
    "/contact",
    "/rss.xml",
    "/atom.xml",
    "/sitemap.xml",
    "/news-sitemap.xml",
    "/llms-full.txt",
    "/classroom",
    "/kids/print",
    "/morning-announcements",
    "/kindness-ambassadors",
  ]) {
    const url = path === "/" ? siteConfig.url : `${siteConfig.url}${path}`;
    if (!text.includes(url)) throw new Error(`llms.txt should link ${path}.`);
  }
  const week = getPublishedWeeks().at(-1);
  if (week && !text.includes(absoluteUrl(week.path))) throw new Error("llms.txt should link the current week.");
  const packs = getClassroomPacks();
  for (const pack of packs.slice(-4)) {
    if (!text.includes(absoluteUrl(pack.path))) throw new Error(`llms.txt should link ${pack.path}.`);
  }
  if (getPublishedExplainers().length && !text.includes(absoluteUrl("/explainers"))) {
    throw new Error("llms.txt should link explainers when they exist.");
  }
  for (const match of text.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
    const url = match[1] ?? "";
    if (!url.startsWith(`${siteConfig.url}/`) && url !== siteConfig.url) {
      throw new Error(`llms.txt should only link this site, not ${url}.`);
    }
  }
  const full = renderLlmsFullTxt();
  if (Buffer.byteLength(full, "utf8") > LLMS_FULL_BYTE_CAP) throw new Error("llms-full.txt is over 300 KB.");
  if (!full.startsWith(`# ${siteConfig.name}\n`)) throw new Error("llms-full.txt should start with the site name.");
  const today = mountainDay();
  const start = addDays(today, -6);
  const recent = getPublishedStories().filter((story) => story.date >= start && story.date <= today);
  const sample = recent[0];
  if (sample && !full.includes(absoluteUrl(`/story/${sample.slug}`))) {
    throw new Error("llms-full.txt should include a story from the last 7 days.");
  }
  if (sample && !full.includes(sample.dek.replace(/\s+/g, " ").trim().slice(0, 80))) {
    throw new Error("llms-full.txt should use the story summary already on the file.");
  }
  const currentPack = packs.at(-1);
  if (currentPack && !full.includes("## Current classroom pack")) {
    throw new Error("llms-full.txt should include the current classroom pack.");
  }
  if (currentPack && !full.includes(absoluteUrl(currentPack.path))) {
    throw new Error("llms-full.txt should link the current classroom pack.");
  }

  const weekPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/week/[start]/page.tsx"), "utf8");
  const packPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/week/[start]/page.tsx"), "utf8");
  if (!weekPage.includes("OlderWeekBanner") || !weekPage.includes('week.start !== latest.start')) {
    throw new Error("Older week roundups should show the banner, and the current week should not.");
  }
  if (!packPage.includes("OlderWeekBanner") || !packPage.includes("pack.start !== latest.start")) {
    throw new Error("Older classroom packs should show the banner, and the current pack should not.");
  }
  const weekRedirect = fs.readFileSync(path.join(process.cwd(), "app/(site)/week/this-week/route.ts"), "utf8");
  const packRedirect = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/this-week/route.ts"), "utf8");
  const helper = fs.readFileSync(path.join(process.cwd(), "lib/llms.ts"), "utf8");
  if (!weekRedirect.includes("redirectToLatest") || !packRedirect.includes("redirectToLatest") || !helper.includes("status: 307")) {
    throw new Error("This-week redirects should be temporary (307).");
  }
  const llmsRoute = fs.readFileSync(path.join(process.cwd(), "app/(site)/llms.txt/route.ts"), "utf8");
  const fullRoute = fs.readFileSync(path.join(process.cwd(), "app/(site)/llms-full.txt/route.ts"), "utf8");
  if (!llmsRoute.includes("text/plain") || !fullRoute.includes("text/plain")) {
    throw new Error("LLM text routes should use text/plain.");
  }
  const readme = fs.readFileSync(path.join(process.cwd(), "README.md"), "utf8");
  if (!readme.includes("/llms.txt") || !readme.includes("/llms-full.txt")) {
    throw new Error("README should list llms.txt and llms-full.txt.");
  }
  const config = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!config.includes('"/llms.txt"') || !config.includes('"/llms-full.txt"')) {
    throw new Error("LLM text files should use the feed cache header.");
  }
  const robots = fs.readFileSync(path.join(process.cwd(), "app/robots.ts"), "utf8");
  if (!robots.includes('allow: "/"')) throw new Error("robots.txt should keep allowing the site.");
}

function yearFixture(partial: Partial<YearReviewStory> & Pick<YearReviewStory, "slug" | "date">): YearReviewStory {
  return {
    title: "Neighbors opened a library garden for the town",
    dek: "Volunteers planted beds and left the gate open for anyone who wanted tomatoes.",
    city: "Boulder",
    country: "US",
    state: "CO",
    alsoStates: [],
    category: "community",
    tags: ["neighbors"],
    sourceName: "A local paper",
    sourceUrl: "https://example.com/story",
    image: "/images/stories/example.webp",
    imageAlt: "A garden bed beside a brick library",
    body: "Volunteers filled the beds and left the gate open.",
    kidFriendly: false,
    ...partial,
  };
}

function adventFixture(extra: Partial<AdventCandidate> & Pick<AdventCandidate, "slug" | "tags">): AdventCandidate {
  return {
    title: "Neighbors shared a garden with children nearby",
    dek: "A short verified summary with enough words to stand as a sentence.",
    body: "Volunteers planted beds and left the gate open for the neighborhood.",
    date: "2026-10-18",
    sourceName: "A local paper",
    sourceUrl: "https://example.com/story",
    kidFriendly: true,
    kidSummary: "Neighbors planted a garden and shared the food with children.",
    ...extra,
  };
}

function assertAdvent() {
  if (ADVENT_ACTS.length !== 24) throw new Error("The advent calendar needs 24 kind acts.");
  const titles = new Set<string>();
  const banned = /\b(?:buy|purchase|purchases|donate|donation|donations|\$|dollars?|money|venmo|gofundme|paypal)\b|https?:|@/i;
  for (const act of ADVENT_ACTS) {
    if (act.day !== ADVENT_ACTS.indexOf(act) + 1) throw new Error(`Act ${act.title} is not in day order.`);
    if (act.title.length < 8 || act.detail.length < 40) throw new Error(`Act “${act.title}” is too short.`);
    if (titles.has(act.title)) throw new Error(`Duplicate act ${act.title}`);
    titles.add(act.title);
    if (banned.test(`${act.title} ${act.detail}`)) throw new Error(`Act “${act.title}” should stay free of purchases, donations, and links.`);
  }
  const tagError = adventActTagsAreReal();
  if (tagError) throw new Error(tagError);
  if (ADVENT_SHARE.length > 200) throw new Error("The advent share text should stay short enough to post.");

  if (doorStatus(1, "2026-11-30") !== "locked" || doorStatus(1, "2026-12-01") !== "open") {
    throw new Error("Door 1 should open on December 1.");
  }
  if (doorStatus(2, "2026-12-01") !== "locked" || doorStatus(24, "2026-12-24") !== "open" || doorStatus(24, "2026-12-26") !== "open") {
    throw new Error("Door locks should follow the Denver calendar date.");
  }
  if (adventBannerVisible(new Date("2026-11-29T18:00:00Z")) || adventBannerVisible(new Date("2026-11-30T06:30:00Z"))) {
    throw new Error("The advent line should stay off before November 30 in Denver.");
  }
  if (!adventBannerVisible(new Date("2026-11-30T07:00:00Z")) || !adventBannerVisible(new Date("2026-12-24T19:00:00Z"))) {
    throw new Error("The advent line should show from November 30 through December 24.");
  }
  if (adventBannerVisible(new Date("2026-12-25T07:00:00Z"))) {
    throw new Error("The advent line should come down on December 25.");
  }
  const dec1 = new Date("2026-12-01T19:00:00Z");
  const dec3 = new Date("2026-12-03T19:00:00Z");
  if (activeHomepageBanner(dec1) !== "giving-tuesday" || !adventBannerVisible(dec1)) {
    throw new Error("On December 1 the Giving Tuesday banner should keep the single slot and the advent line should still show.");
  }
  if (activeHomepageBanner(dec3) !== null || !adventBannerVisible(dec3)) {
    throw new Error("On December 3 the advent line should show with no other seasonal banner.");
  }

  const previewNow = new Date("2026-11-03T18:00:00Z");
  if (adventToday("2026-12-10", previewNow, false) !== "2026-11-03") {
    throw new Error("Production should ignore a preview date.");
  }
  if (adventToday("2026-12-10", previewNow, true) !== "2026-12-10") {
    throw new Error("A dev server should be able to preview a Denver date.");
  }
  if (adventToday("2026-02-31", previewNow, true) !== "2026-11-03") {
    throw new Error("A bad preview date should fall through.");
  }

  const tomorrow = adventNextPrompt(3, "2026-12-03");
  if (tomorrow.text !== "Come back tomorrow for door 4." || tomorrow.href !== adventDayPath(4)) {
    throw new Error("An open door should point to tomorrow.");
  }
  if (!adventNextPrompt(3, "2026-11-20").text.includes("December 1")) {
    throw new Error("Before December, the prompt should say when the first door opens.");
  }
  if (!adventNextPrompt(10, "2026-12-26").text.includes("All 24 doors are open.")) {
    throw new Error("After December 24, the prompt should say every door is open.");
  }
  if (adventNextPrompt(2, "2026-12-10").href !== adventDayPath(10)) {
    throw new Error("A past door should point at today's door.");
  }

  const lockedLines = adventOgLines({
    day: 4,
    status: "locked",
    act: ADVENT_ACTS[3],
    story: adventFixture({ slug: "secret-story", tags: ["birds"], title: "Secret title that must not leak" }),
  });
  if (lockedLines.title.includes("Secret") || !lockedLines.title.includes("opens December 4")) {
    throw new Error("A locked door image should not reveal the story.");
  }

  const both = adventFixture({ slug: "both-story", tags: ["libraries", "kids", "students"], date: "2026-10-01" });
  const kids = adventFixture({ slug: "kids-story", tags: ["kids", "students"], date: "2026-10-02" });
  const placed = buildAdventCalendar([both, kids], { pins: {} }, "2026-12-24");
  if (placed.doors.find((door) => door.day === 1)?.story?.slug !== "both-story") {
    throw new Error("A library story should stay on the reading door when a broader day could also use it.");
  }
  if (placed.doors.find((door) => door.day === 9)?.story?.slug !== "kids-story") {
    throw new Error("The classmate door should take the remaining classroom story.");
  }

  const pinned = buildAdventCalendar([both, kids], { pins: { "9": "both-story" } }, "2026-12-24");
  const pinnedDoor = pinned.doors.find((door) => door.day === 9);
  if (!pinnedDoor?.pinned || pinnedDoor.story?.slug !== "both-story") throw new Error("A pin should choose that door's story.");
  if (pinned.doors.some((door) => door.day !== 9 && door.story?.slug === "both-story")) {
    throw new Error("A pinned story should not also be used on another door.");
  }

  const violent = adventFixture({
    slug: "violent-story",
    tags: ["libraries"],
    title: "Neighbors held a vigil after the shooting",
    kidSummary: "A class talked about a shooting in town and then planted flowers together.",
  });
  const blocked = buildAdventCalendar([violent, kids], { pins: { "1": "violent-story" } }, "2026-12-01");
  if (!blocked.pinErrors.some((error) => error.includes("violent-story"))) {
    throw new Error("A pin should not put a violent story on a door.");
  }
  if (blocked.doors.some((door) => door.story?.slug === "violent-story")) {
    throw new Error("The blocked pin should not fill a door.");
  }
  const adult = buildAdventCalendar([adventFixture({ slug: "adult-story", tags: ["libraries"], kidFriendly: false })], { pins: { "1": "adult-story" } }, "2026-12-01");
  if (!adult.pinErrors.some((error) => error.includes("kid-friendly"))) throw new Error("A pin should require a kid-friendly story.");
  const missing = buildAdventCalendar([], { pins: { "4": "missing-slug" } }, "2026-12-04");
  if (!missing.pinErrors.some((error) => error.includes("missing-slug"))) throw new Error("A missing pin should be reported.");
  const duplicate = buildAdventCalendar([both], { pins: { "1": "both-story", "3": "both-story" } }, "2026-12-24");
  if (!duplicate.pinErrors.some((error) => error.includes("already used"))) throw new Error("A story should not be pinned twice.");
  if (duplicate.doors.filter((door) => door.story?.slug === "both-story").length !== 1) {
    throw new Error("A repeated pin should only fill one door.");
  }

  for (const value of [{ pins: { "25": "both-story" } }, { pins: { "01": "both-story" } }, { pins: { "1": "Not A Slug" } }, { extra: true }]) {
    let threw = false;
    try {
      parseAdventEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Advent config should reject ${JSON.stringify(value)}`);
  }

  const published = getPublishedStories();
  const config = loadAdventConfig();
  const live = buildAdventCalendar(published, config, "2026-12-24");
  if (live.pinErrors.length) throw new Error(`Advent config: ${live.pinErrors.join("; ")}`);
  if (live.doors.length !== 24) throw new Error("The calendar should have 24 doors.");
  const slugs = new Set<string>();
  for (const door of live.doors) {
    if (!door.story) throw new Error(`Door ${door.day} has no archive story.`);
    if (slugs.has(door.story.slug)) throw new Error(`${door.story.slug} is used on more than one door.`);
    slugs.add(door.story.slug);
    const reason = adventBlockReason(door.story);
    if (reason) throw new Error(`${door.story.slug} is on door ${door.day} but ${reason}.`);
    const pin = config.pins[String(door.day)];
    if (door.pinned !== (pin === door.story.slug)) throw new Error(`Door ${door.day} pin flag does not match the editor file.`);
    if (!door.pinned && door.score === 0) throw new Error(`Door ${door.day} (${door.act.theme}) has a weak automatic match.`);
  }
  const early = buildAdventCalendar(published, config, "2026-11-15");
  if (early.doors.some((door) => door.status !== "locked")) throw new Error("Every door should be locked on November 15.");
  if (early.doors.map((door) => door.story?.slug).join() !== live.doors.map((door) => door.story?.slug).join()) {
    throw new Error("Story picks should not change just because a door is locked.");
  }
  const opened = buildAdventCalendar(published, config, "2026-12-10");
  const openDays = opened.doors.filter((door) => door.status === "open").map((door) => door.day);
  if (openDays.join(",") !== "1,2,3,4,5,6,7,8,9,10") throw new Error(`December 10 should open doors 1 through 10, got ${openDays.join(",")}.`);
  const earlyPaths = adventIndexablePaths(early);
  if (earlyPaths.includes(adventDayPath(1)) || !earlyPaths.includes(ADVENT_PATH) || !earlyPaths.includes(ADVENT_PRINT_PATH)) {
    throw new Error("Before December, the sitemap list should be the calendar and the print page only.");
  }
  const midPaths = adventIndexablePaths(opened);
  if (!midPaths.includes(adventDayPath(10)) || midPaths.includes(adventDayPath(11))) {
    throw new Error("The sitemap list should include open doors and leave later doors out.");
  }

  const urls = new Set(sitemap().map((entry) => entry.url));
  const current = getAdventCalendar();
  for (const path of adventIndexablePaths(current)) {
    if (!urls.has(absoluteUrl(path))) throw new Error(`The sitemap should include ${path}.`);
  }
  for (const door of current.doors) {
    const listed = urls.has(absoluteUrl(door.path));
    if (listed !== (door.status === "open" && Boolean(door.story))) {
      throw new Error(`${door.path} sitemap entry does not match its lock on ${current.today}.`);
    }
    if (urls.has(absoluteUrl(door.printPath))) throw new Error(`${door.printPath} should stay out of the sitemap.`);
  }
  if (urls.has(absoluteUrl("/advent"))) throw new Error("The /advent redirect should stay out of the sitemap.");
  if (adventUnpinnedDays(live).length !== live.doors.filter((door) => !door.pinned).length) {
    throw new Error("The gap list should be the unpinned doors.");
  }

  if (CALENDAR_HUBS.advent.path !== ADVENT_PATH) throw new Error("The calendar advent hub drifted.");
  const giving = getObservancePage("giving-tuesday", "2026-10-31");
  const volunteers = getObservancePage("international-volunteer-day", "2026-10-31");
  if (!giving?.hubs.some((hub) => hub.path === ADVENT_PATH) || !volunteers?.hubs.some((hub) => hub.path === ADVENT_PATH)) {
    throw new Error("Giving Tuesday and International Volunteer Day should link the advent calendar.");
  }

  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (home.indexOf("<AdventBanner") < home.indexOf("<GivingTuesdayBanner")) {
    throw new Error("The advent line should render after the single seasonal banner.");
  }
  const banner = fs.readFileSync(path.join(process.cwd(), "components/advent-banner.tsx"), "utf8");
  if (banner.includes("activeHomepageBanner")) throw new Error("The advent line should stay outside the single-banner slot.");
  const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
  if (!css.includes(".advent-banner") || !css.includes(".advent-grid") || !css.includes(".advent-sheet")) {
    throw new Error("Advent styles should include the banner, the door grid, and the print sheet.");
  }
  const dayPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/advent/2026/[day]/page.tsx"), "utf8");
  const views = fs.readFileSync(path.join(process.cwd(), "components/advent-views.tsx"), "utf8");
  if (!dayPage.includes("EmailSignup") || !dayPage.includes("AdventPromptLine") || !dayPage.includes("index: false") || !dayPage.includes("siteConfig.editor.name")) {
    throw new Error("A door page should include the signup, the return prompt, a noindex lock, and the public masthead.");
  }
  if (!views.includes("ListenControls") || !views.includes("speak-kid") || !views.includes("Read aloud")) {
    throw new Error("Open doors should use the read-aloud control and the kid summary.");
  }
  if (dayPage.includes("Jane ") || views.includes("Jane ")) throw new Error("Advent pages should use the public masthead, not a personal name.");
  for (const file of ["app/(site)/kids/browse.tsx", "app/(site)/kindness-challenge/page.tsx", "app/(site)/calendar/page.tsx", "components/kindness-links.tsx", "scripts/indexnow.ts"]) {
    const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!source.includes("ADVENT_PATH") && !source.includes("adventIndexablePaths")) {
      throw new Error(`${file} should link the advent calendar.`);
    }
  }
  const guide = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!guide.includes("## December Advent of Good News") || !guide.includes("data/advent-2026.json") || !guide.includes("npm run advent-gaps")) {
    throw new Error("ADDING_STORIES.md should explain how to pin an advent day.");
  }
  const redirect = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!redirect.includes('source: "/advent"') || !redirect.includes('destination: "/advent/2026"')) {
    throw new Error("The /advent redirect should point at /advent/2026.");
  }
  const unpinned = adventUnpinnedDays(live);
  console.log(`Advent ${live.year}: 24 doors, ${unpinned.length} without an editor pin.`);
}


function assertYearInReview() {
  if (YEAR_IN_REVIEW_PREVIEW) {
    throw new Error("YEAR_IN_REVIEW_PREVIEW must stay false so the roundup is not indexed early.");
  }
  if (YEAR_IN_REVIEW_TIME_ZONE !== "America/Denver") {
    throw new Error("The year in review clock should be America/Denver.");
  }
  const edition = YEAR_IN_REVIEW_EDITIONS.find((item) => item.year === 2026);
  if (!edition || edition.publishOn !== "2026-12-15" || edition.promoThrough !== "2027-01-10") {
    throw new Error("The 2026 review should publish on December 15 and promote through January 10.");
  }
  const before = new Date("2026-12-15T06:59:00Z");
  const open = new Date("2026-12-15T07:00:00Z");
  const stillUp = new Date("2027-01-11T06:59:00Z");
  const afterPromo = new Date("2027-01-11T07:00:00Z");
  if (yearInReviewIndexable(2026, { now: before }) || yearInReviewPromo({ now: before })) {
    throw new Error("The review should stay noindex, and unlinked, before December 15 Denver time.");
  }
  if (!yearInReviewIndexable(2026, { now: open }) || !yearInReviewPromo({ now: open })) {
    throw new Error("The review should be indexable, with a promo link, at December 15 Denver midnight.");
  }
  if (!yearInReviewIndexable(2026, { now: stillUp }) || !yearInReviewPromo({ now: stillUp })) {
    throw new Error("The promo should still show at the end of January 10 Denver time.");
  }
  if (!yearInReviewIndexable(2026, { now: afterPromo }) || yearInReviewPromo({ now: afterPromo })) {
    throw new Error("After January 10 the page stays indexable and the promo links come down.");
  }
  if (!yearInReviewIndexable(2026, { now: before, preview: true }) || !yearInReviewPromo({ now: before, preview: true })) {
    throw new Error("The preview flag should force the published state before December 15.");
  }
  if (yearInReviewRobots(2026, { now: before }).index !== false) {
    throw new Error("Robots should be noindex before the publish date.");
  }
  if (yearInReviewRobots(2026, { now: open }).index !== true) {
    throw new Error("Robots should allow indexing on the publish date.");
  }
  const otherSignals =
    YEAR_IN_REVIEW_SCORE.top5First +
    YEAR_IN_REVIEW_SCORE.worldPick +
    YEAR_IN_REVIEW_SCORE.image +
    YEAR_IN_REVIEW_SCORE.recencyMax +
    YEAR_IN_REVIEW_SCORE.cheersMax;
  if (YEAR_IN_REVIEW_SCORE.storyOfTheDay <= otherSignals) {
    throw new Error("Story of the Day should outrank the other score signals combined.");
  }

  const featured = yearFixture({ slug: "oct-featured", date: "2026-10-02", state: "CO", featured: true });
  const later = yearFixture({ slug: "oct-later", date: "2026-10-28", state: "CO", top5: 1 });
  const january = yearFixture({ slug: "jan-story", date: "2026-01-20", state: "ME" });
  const old = yearFixture({ slug: "old-story", date: "2025-12-01", state: "ME" });
  const shooting = yearFixture({
    slug: "co-shooting",
    date: "2026-10-12",
    state: "CO",
    title: "Officers responded after a downtown shooting",
    dek: "A shooting downtown brought officers to the block before sunrise.",
    featured: true,
  });
  const world = yearFixture({
    slug: "accra-garden",
    date: "2026-10-18",
    country: "GH",
    state: undefined,
    city: "Accra",
    title: "Students planted a learning garden in Accra",
    dek: "The class planted vegetables and left the beds open for the next group.",
  });
  const kid = yearFixture({
    slug: "kid-garden",
    date: "2026-10-09",
    state: "VT",
    tags: ["kids", "students"],
    kidFriendly: true,
    kidSummary:
      "Students in Vermont planted a garden beside their school library. They water it after class and anyone in the town can pick a tomato. The beds are small. The harvest is for sharing.",
    kidQuestions: [
      "Why might a class plant food that other people can pick?",
      "What is one job a student could do in a school garden?",
    ],
  });
  const responder = yearFixture({
    slug: "ems-save",
    date: "2026-11-02",
    state: "UT",
    tags: ["ems", "first-responders"],
    category: "heroes",
    title: "Paramedics helped a hiker back to the trailhead",
    dek: "A crew walked the hiker out and stayed until a relative arrived.",
  });
  const animal = yearFixture({
    slug: "otter-release",
    date: "2026-11-03",
    state: "OR",
    category: "animals",
    tags: ["wildlife-conservation"],
    title: "A rescued otter went back to the river",
    dek: "Caregivers released the otter after it could swim on its own.",
  });
  const config = emptyYearInReviewConfig();
  if (YEAR_IN_REVIEW_MONTH_MINIMUM !== 20) {
    throw new Error("The month grid minimum should stay at 20 qualifying stories.");
  }
  const octoberFillers = Array.from({ length: 16 }, (_, index) =>
    yearFixture({ slug: `oct-fill-${index + 1}`, date: "2026-10-11", state: "CO" }),
  );
  const september = Array.from({ length: 19 }, (_, index) =>
    yearFixture({ slug: `sep-fill-${index + 1}`, date: "2026-09-15", state: "NH" }),
  );
  const december = Array.from({ length: 20 }, (_, index) =>
    yearFixture({ slug: `dec-fill-${index + 1}`, date: "2026-12-05", state: "WA" }),
  );
  const sample = [featured, later, january, old, shooting, world, kid, responder, animal, ...octoberFillers, ...september, ...december];
  const review = buildYearInReview(sample, config, 2026);
  if (review.pinErrors.length) throw new Error(review.pinErrors.join("; "));
  const octoberQualifying = sample.filter(
    (story) => story.date.startsWith("2026-10") && storyQualifiesForYear(story, 2026, config),
  ).length;
  if (octoberQualifying !== YEAR_IN_REVIEW_MONTH_MINIMUM) {
    throw new Error(`The October fixture should sit on the minimum, not ${octoberQualifying}.`);
  }
  const october = review.months.find((month) => month.key === "10");
  if (october?.story.slug !== "oct-featured" || october.qualifying !== YEAR_IN_REVIEW_MONTH_MINIMUM) {
    throw new Error("Story of the Day should win its month over a later Top 5 story.");
  }
  const decemberMonth = review.months.find((month) => month.key === "12");
  if (!decemberMonth || decemberMonth.qualifying !== 20) {
    throw new Error("December should appear once it reaches the minimum. It is not held back for being incomplete.");
  }
  if (review.months.some((month) => month.key === "01" || month.key === "09" || month.key === "11")) {
    throw new Error("A month below the minimum should stay off the month grid.");
  }
  if (!review.belowMinimum.some((month) => month.key === "01" && month.qualifying === 1)) {
    throw new Error("January's one story should be counted as below the minimum.");
  }
  if (!review.belowMinimum.some((month) => month.key === "09" && month.qualifying === 19)) {
    throw new Error("A month with 19 qualifying stories should stay below the minimum.");
  }
  if (!review.belowMinimum.some((month) => month.key === "02" && month.qualifying === 0)) {
    throw new Error("A month with no story should be listed below the minimum.");
  }
  if (review.numbers.months !== review.months.length || review.numbers.months !== 2) {
    throw new Error("Months of daily publishing should count only the months on the grid.");
  }
  const maine = review.slots.find((slot) => slot.state.code === "ME");
  if (maine?.story?.slug !== "jan-story") {
    throw new Error("A story from a thin month should stay eligible for its state.");
  }
  const note = yearInReviewDailyPublishingNote(review);
  if (note !== `${siteConfig.name} began publishing every day in October 2026.`) {
    throw new Error(`The daily publishing note should name the first month at the minimum. Got: ${note}`);
  }
  const march = Array.from({ length: 20 }, (_, index) =>
    yearFixture({ slug: `mar-fill-${index + 1}`, date: "2026-03-04", state: "ID" }),
  );
  const november = Array.from({ length: 20 }, (_, index) =>
    yearFixture({ slug: `nov-fill-${index + 1}`, date: "2026-11-04", state: "ID" }),
  );
  const shifted = buildYearInReview([...march, ...november], config, 2026);
  if (shifted.months[0]?.key !== "03" || yearInReviewDailyPublishingNote(shifted) !== `${siteConfig.name} began publishing every day in March 2026.`) {
    throw new Error("The daily publishing note should follow the earliest month that meets the minimum.");
  }
  const report = formatYearInReviewGapReport(review);
  if (!report.includes("Stories are never backdated.")) {
    throw new Error("The gap report should say stories are never backdated.");
  }
  if (report.includes("daily run") || report.includes("can fill")) {
    throw new Error("The gap report should not suggest filling empty months.");
  }
  if (!report.includes("September (19)") || !report.includes("January (1)") || !report.includes("December (20)")) {
    throw new Error("The gap report should list qualifying counts for thin months and months on the page.");
  }
  if (review.stories.some((story) => story.slug === "old-story" || story.slug === "co-shooting")) {
    throw new Error("A prior-year story or a shooting story should stay off the roundup.");
  }
  if (review.world[0]?.story.slug !== "accra-garden") throw new Error("The world section should keep the non-US story.");
  if (review.kids[0]?.story.slug !== "kid-garden") throw new Error("The classroom section should keep the kid-safe story.");
  if (!review.firstResponders.some((item) => item.story.slug === "ems-save")) {
    throw new Error("The first responder section should keep the tagged rescue.");
  }
  if (!review.animals.some((item) => item.story.slug === "otter-release")) {
    throw new Error("The animals section should keep the nature story.");
  }
  if (review.numbers.stories !== sample.filter((story) => storyQualifiesForYear(story, 2026, config)).length) {
    throw new Error("The numbers block should count qualifying archive stories, not invented ones.");
  }
  if (review.gaps.some((slot) => slot.story)) throw new Error("A gap card should not invent a story.");

  const pinned = buildYearInReview(sample, { ...config, months: { "10": "oct-later" } }, 2026);
  if (pinned.months.find((month) => month.key === "10")?.story.slug !== "oct-later" || !pinned.months.find((month) => month.key === "10")?.pinned) {
    throw new Error("A month pin should replace the automatic pick.");
  }
  const thinPin = buildYearInReview(sample, { ...config, months: { "01": "jan-story" } }, 2026);
  if (thinPin.months.some((month) => month.key === "01")) {
    throw new Error("A pin should not put a thin month on the grid.");
  }
  if (!thinPin.pinErrors.some((error) => error.includes("months.01") && error.includes("minimum"))) {
    throw new Error("A pin on a thin month should explain the minimum.");
  }
  const blockedPin = buildYearInReview(sample, { ...config, months: { "10": "co-shooting" }, states: { CO: "co-shooting" } }, 2026);
  if (!blockedPin.pinErrors.some((error) => error.includes("co-shooting") && error.includes("content filter"))) {
    throw new Error("A pin should not put a shooting story back on the roundup.");
  }
  if (blockedPin.stories.some((story) => story.slug === "co-shooting")) {
    throw new Error("The blocked pin should not render.");
  }
  const worldPin = buildYearInReview(sample, { ...config, world: ["oct-featured"] }, 2026);
  if (!worldPin.pinErrors.some((error) => error.includes("United States"))) {
    throw new Error("A world pin should reject a United States story.");
  }
  const kidPin = buildYearInReview([featured], { ...config, kids: ["oct-featured"] }, 2026);
  if (!kidPin.pinErrors.some((error) => error.includes("classroom filter"))) {
    throw new Error("A kids pin should reject a story that is not classroom-ready.");
  }
  if (YEAR_IN_REVIEW_LIMITS.kids < 1 || YEAR_IN_REVIEW_LIMITS.firstResponders < 1 || YEAR_IN_REVIEW_LIMITS.animals < 1) {
    throw new Error("Section limits should keep at least one automatic pick.");
  }

  for (const value of [
    { exclude: ["Not A Slug"], months: {}, states: {}, world: [], kids: [], firstResponders: [], animals: [] },
    { exclude: [], months: { "13": "oct-featured" }, states: {}, world: [], kids: [], firstResponders: [], animals: [] },
    { exclude: [], months: {}, states: {}, world: ["dup", "dup"], kids: [], firstResponders: [], animals: [] },
    { extra: true },
  ]) {
    let threw = false;
    try {
      parseYearInReviewEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Year in Review config should reject ${JSON.stringify(value)}`);
  }
  if (Object.keys(parseYearInReviewEditorConfig(emptyYearInReviewConfig())).length !== 7) {
    throw new Error("An empty editor file should keep the seven lists.");
  }

  const live = getYearInReview(2026);
  if (live.numbers.stories < 1 || live.months.length < 1) {
    throw new Error("The 2026 review should render real archive stories.");
  }
  for (const month of live.months) {
    if (!month.story.date.startsWith(`2026-${month.key}`)) {
      throw new Error(`${month.story.slug} is filed under ${month.name} without a matching date.`);
    }
    if (yearInReviewBlockReason(month.story)) {
      throw new Error(`${month.story.slug} is on the roundup but matches the content filter.`);
    }
    if (month.qualifying < YEAR_IN_REVIEW_MONTH_MINIMUM) {
      throw new Error(`${month.name} is on the month grid with only ${month.qualifying} qualifying stories.`);
    }
  }
  for (const month of live.belowMinimum) {
    if (month.qualifying >= YEAR_IN_REVIEW_MONTH_MINIMUM) {
      throw new Error(`${month.name} meets the minimum and should be on the month grid.`);
    }
    if (live.months.some((pick) => pick.key === month.key)) {
      throw new Error(`${month.name} is both shown and listed as below the minimum.`);
    }
  }
  if (live.numbers.months !== live.months.length) {
    throw new Error("Months of daily publishing should count the months on the grid.");
  }
  const liveNote = yearInReviewDailyPublishingNote(live);
  if (live.months[0]) {
    const expectedNote = `${siteConfig.name} began publishing every day in ${live.months[0].name} ${live.year}.`;
    if (liveNote !== expectedNote) {
      throw new Error(`The daily publishing note should be derived from the first month on the grid. Got: ${liveNote}`);
    }
  } else if (liveNote) {
    throw new Error("The daily publishing note should be omitted when no month meets the minimum.");
  }
  const description = yearInReviewDescription(live);
  if (!description.includes("Year in Review 2026")) {
    throw new Error("The meta description should keep the Year in Review title.");
  }
  if (/best good news stories of 2026|each month of|full year|every month/i.test(description)) {
    throw new Error("The meta description should not claim a full calendar year.");
  }
  for (const slot of live.covered) {
    if (!slot.story) continue;
    if (slot.story.country !== "US") throw new Error(`${slot.story.slug} is not a US story.`);
    if (slot.story.state !== slot.state.code && !slot.story.alsoStates.includes(slot.state.code)) {
      throw new Error(`${slot.story.slug} is filed on ${slot.state.code} without a matching state.`);
    }
  }
  const node = yearInReviewJsonLd(live)["@graph"][0] as { "@type": string[]; mainEntity: { "@type"?: string } };
  if (!node["@type"].includes("Article") || !node["@type"].includes("CollectionPage")) {
    throw new Error("Year in Review schema should be an Article and a CollectionPage.");
  }
  if (node.mainEntity["@type"] !== "ItemList") throw new Error("Year in Review schema should include an ItemList.");

  const urls = sitemap().map((entry) => entry.url);
  const yearListed = urls.some((url) => url.endsWith(yearInReviewPath(2026)));
  const indexListed = urls.some((url) => url.endsWith(YEAR_IN_REVIEW_INDEX_PATH));
  if (yearListed !== yearInReviewIndexable(2026) || indexListed !== yearInReviewIndexPublic()) {
    throw new Error("The sitemap should include the year in review only after the publish date.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("yearInReviewIndexable")) {
    throw new Error("IndexNow should add the year in review only when it is indexable.");
  }
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("YearInReviewBanner") || !home.includes("GivingTuesdayBanner")) {
    throw new Error("The homepage should mount the year in review banner beside the other seasonal banners.");
  }
  const banner = fs.readFileSync(path.join(process.cwd(), "components/year-in-review-banner.tsx"), "utf8");
  if (banner.includes("activeHomepageBanner")) {
    throw new Error("The year in review banner should coexist with the single seasonal banner, not replace it.");
  }
  if (banner.includes("stories of the year")) {
    throw new Error("The year in review banner should not claim a full calendar year.");
  }
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!footer.includes("yearInReviewPromo")) throw new Error("The footer link should follow the promo window.");
  const header = fs.readFileSync(path.join(process.cwd(), "components/header.tsx"), "utf8");
  if (!header.includes("yearInReviewHref")) throw new Error("The nav link should be passed in only during the promo window.");
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/year-in-review/[year]/page.tsx"), "utf8");
  for (const needle of [
    "yearInReviewRobots",
    "yearInReviewJsonLd",
    "EmailSignup",
    "PrintButton",
    "ShareButtons",
    "siteConfig.editor.name",
    "?preview=1",
    "/state/",
  ]) {
    if (!page.includes(needle)) throw new Error(`The year in review page is missing ${needle}.`);
  }
  if (page.includes("Jane ") || page.includes("By John")) {
    throw new Error("The year in review page should use the public masthead, not a personal name.");
  }
  if (page.includes("Best story of each month") || page.includes("one story for each month")) {
    throw new Error("The month section should not claim a story for every month of the year.");
  }
  if (!page.includes("Month by month since daily publishing began") || !page.includes("yearInReviewDailyPublishingNote")) {
    throw new Error("The month section should describe daily publishing from the archive.");
  }
  if (!page.includes("Months of daily publishing")) {
    throw new Error("The numbers block should count months of daily publishing.");
  }
  const indexPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/year-in-review/page.tsx"), "utf8");
  if (indexPage.includes("one story for every month") || indexPage.includes("stories of that year")) {
    throw new Error("The year index should not claim a story for every month.");
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("data/year-in-review-2026.json") || !docs.includes("year-in-review-gaps")) {
    throw new Error("ADDING_STORIES.md should explain year in review pins and the gap report.");
  }
  const yearDocsStart = docs.indexOf("## Good News Year in Review");
  const yearDocsEnd = docs.indexOf("## Weekly Kindness Challenge");
  const yearDocs = yearDocsStart >= 0 && yearDocsEnd > yearDocsStart ? docs.slice(yearDocsStart, yearDocsEnd) : "";
  if (!yearDocs.includes("never backdated") || !yearDocs.includes("YEAR_IN_REVIEW_MONTH_MINIMUM")) {
    throw new Error("ADDING_STORIES.md should explain the month minimum and that stories are never backdated.");
  }
  if (yearDocs.includes("fill holes") || yearDocs.includes("can fill")) {
    throw new Error("ADDING_STORIES.md should not suggest filling empty year-in-review months.");
  }
  console.log(formatYearInReviewGapReport(live));
}

function assertYearNumbers() {
  const stories = getPublishedStories();
  const missingSlug = yearNumberErrors(
    [{ slug: "not-a-real-story", unit: "meals", number: 4, phrase: "served 4 meals" }],
    stories,
  );
  if (!missingSlug.some((error) => error.includes("not a published story"))) {
    throw new Error("A numbers row should fail when the slug is not a published story.");
  }
  const sample = stories.find((story) => story.date.startsWith("2026") && !yearInReviewBlockReason(story));
  if (!sample) throw new Error("The archive should have a 2026 story the numbers filter can test.");
  const wrongNumber = yearNumberErrors(
    [{ slug: sample.slug, unit: "meals", number: 999999, phrase: sample.title }],
    stories,
  );
  if (!wrongNumber.some((error) => error.includes("does not appear"))) {
    throw new Error("A numbers row should fail when the number is not in the phrase.");
  }
  if (wrongNumber.some((error) => error.includes("not in the story"))) {
    throw new Error("A phrase copied from the story title should be found.");
  }
  const missingPhrase = yearNumberErrors(
    [{ slug: sample.slug, unit: "meals", number: 9, phrase: "served 9 meals on a made-up Tuesday" }],
    stories,
  );
  if (!missingPhrase.some((error) => error.includes("not in the story"))) {
    throw new Error("A numbers row should fail when the phrase is not copied from the story.");
  }
  if (missingPhrase.some((error) => error.includes("does not appear"))) {
    throw new Error("A digit in the phrase should satisfy the number check.");
  }
  if (numberAppears("rescued six people", 6)) {
    throw new Error("A number written as a word should not count as digits in the phrase.");
  }
  if (!numberAppears("packed more than 1,200 meals", 1200) || !numberAppears("raised $1,027,397.53", 1027397.53)) {
    throw new Error("Commas and cents in a phrase should still match the number.");
  }
  const estimated = yearNumberErrors(
    [{ slug: sample.slug, unit: "meals", number: 12, phrase: "about 12 meals" }],
    stories,
  );
  if (!estimated.some((error) => error.includes("estimate"))) {
    throw new Error("An approximate phrase should fail the numbers check.");
  }

  const sheet = getYearNumbersSheet(YEAR_NUMBERS_YEAR, stories);
  if (sheet.entries.length < 40 || sheet.entries.length > 80) {
    throw new Error(`The numbers sheet should hold 40 to 80 sourced figures. It has ${sheet.entries.length}.`);
  }
  if (sheet.groups.length < 10) {
    throw new Error(`The numbers sheet should keep at least 10 units. It has ${sheet.groups.length}.`);
  }
  const citation = `${siteConfig.name}, ${YEAR_NUMBERS_YEAR} Good News by the Numbers, ${siteConfig.domain}${yearNumbersPath(YEAR_NUMBERS_YEAR)}`;
  if (sheet.citation !== citation) {
    throw new Error(`Citation should be the press line. Got: ${sheet.citation}`);
  }
  for (const group of sheet.groups) {
    if (!group.total) throw new Error(`${group.unit} is missing its total.`);
    if (group.facts.some((fact) => fact.unit !== group.unit)) {
      throw new Error(`${group.unit} mixed a different unit into the total.`);
    }
    const storyCount = new Set(group.facts.map((fact) => fact.slug)).size;
    if (group.total.stories !== storyCount) {
      throw new Error(`${group.unit} should count stories, not rows.`);
    }
    if (!group.total.label.startsWith("at least ") || !group.total.label.includes(`across ${storyCount} `)) {
      throw new Error(`${group.unit} total should read at least N across X stories. Got: ${group.total.label}`);
    }
  }
  const urls = sitemap().map((entry) => entry.url);
  const listed = urls.some((url) => url.endsWith(yearNumbersPath(YEAR_NUMBERS_YEAR)));
  if (listed !== yearInReviewIndexable(YEAR_NUMBERS_YEAR)) {
    throw new Error("The sitemap should include the numbers sheet only when the year in review is indexable.");
  }
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/year-in-review/[year]/numbers/page.tsx"), "utf8");
  for (const needle of [
    "yearInReviewRobots",
    "yearNumbersJsonLd",
    "Methodology",
    "Cite this",
    "siteConfig.editor.name",
    "/year-in-review/2026/numbers.csv",
    "at least N across X stories",
  ]) {
    if (!page.includes(needle)) throw new Error(`The numbers page is missing ${needle}.`);
  }
  if (page.includes("Jane ") || page.includes("By John")) {
    throw new Error("The numbers page should use the public masthead, not a personal name.");
  }
  const yearPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/year-in-review/[year]/page.tsx"), "utf8");
  if (!yearPage.includes('href="/year-in-review/2026/numbers"')) {
    throw new Error("The 2026 roundup should link the numbers sheet.");
  }
  const press = fs.readFileSync(path.join(process.cwd(), "lib/press.ts"), "utf8");
  if (!press.includes("/year-in-review/2026/numbers")) {
    throw new Error("The press kit should link the numbers sheet.");
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("data/numbers-2026.json") || !docs.includes("/year-in-review/2026/numbers")) {
    throw new Error("ADDING_STORIES.md should explain the numbers sheet.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("yearNumbersPath")) {
    throw new Error("IndexNow should add the numbers sheet only when the year in review is indexable.");
  }
  console.log(`Year numbers: ${sheet.entries.length} figures in ${sheet.groups.length} units.`);
  for (const group of sheet.groups) console.log(`  ${group.unit}: ${group.total?.label}`);
}

function assertBriefing() {
  const cleaned = speakable("Read https://example.com/story today.");
  if (cleaned !== "Read today.") throw new Error(`Spoken briefing text should drop URLs. Got: ${cleaned}`);
  const emoji = speakable("A win 🌟 for the town.");
  if (emoji !== "A win for the town.") throw new Error(`Spoken briefing text should drop emoji. Got: ${emoji}`);
  const credit = speakable("Channel3000 / WTMJ (CNN Newsource)");
  if (credit !== "Channel3000 and WTMJ, CNN Newsource") {
    throw new Error(`Spoken outlet names should be readable. Got: ${credit}`);
  }
  const marked = speakable("Hello <em>there</em> & friends.");
  if (marked !== "Hello there and friends.") throw new Error(`Spoken briefing text should drop markup. Got: ${marked}`);

  const huge = `${"Neighbors shared a long happy story about the town. ".repeat(80)}`;
  const fitted = fitSpokenScript(
    "Here's the opening.",
    Array.from({ length: 5 }, () => ({
      place: "Sample Town",
      sourceName: "Sample Paper",
      sentences: [huge, "A second sentence that can be dropped."],
    })),
    "That's the close.",
  );
  if (fitted.mainText.length >= ALEXA_MAIN_TEXT_LIMIT) {
    throw new Error(`A long briefing must stay under ${ALEXA_MAIN_TEXT_LIMIT} characters.`);
  }
  if (!fitted.mainText.startsWith("Here's the opening.") || !fitted.mainText.includes("Reported by Sample Paper.")) {
    throw new Error("A trimmed briefing should keep the opening and the outlet credit.");
  }

  const note = smartSpeakerNote();
  if (alexaBriefing.published || note.href || !note.text.includes("coming soon")) {
    throw new Error("The smart-speaker note should stay generic until the skill is published.");
  }

  const today = mountainDay();
  const published = getPublishedStories().filter((story) => story.date <= today);
  const briefings = loadBriefings(published, today);
  const latest = latestBriefing(briefings);
  if (!latest) throw new Error("The archive should have a daily briefing.");
  const homepage = getTop5(published);
  const choir = latest.stories.find((story) => story.slug === "sheboygan-dementia-choir");
  if (choir && !choir.blurb.includes("November 21")) {
    throw new Error("A middle initial should not cut a spoken sentence short.");
  }
  if (homepage.length === 5 && homepage.every((story) => story.date <= today)) {
    const same = latest.stories.map((story) => story.slug).join();
    if (same !== homepage.map((story) => story.slug).join()) {
      throw new Error("The latest briefing should use the same Top 5 as the homepage.");
    }
  }
  if (latest.date !== published.map((story) => story.date).sort().at(-1)) {
    throw new Error("The latest briefing should be the newest edition date.");
  }

  const counts = new Map<string, number>();
  for (const story of published) counts.set(story.date, (counts.get(story.date) ?? 0) + 1);
  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(BRIEFING_PATH))) throw new Error("The sitemap should include /briefing.");

  for (const briefing of briefings) {
    if (briefing.stories.length !== 5) throw new Error(`${briefing.date} should brief five stories.`);
    if (briefing.mainText.length >= ALEXA_MAIN_TEXT_LIMIT) {
      throw new Error(`${briefing.date} is over Amazon's text limit (${briefing.mainText.length}).`);
    }
    if (!briefing.mainText.startsWith(briefingIntro(briefing.date))) {
      throw new Error(`${briefing.date} should open with the spoken intro.`);
    }
    if (!briefing.mainText.endsWith(briefingSignoff())) {
      throw new Error(`${briefing.date} should close by pointing at the site.`);
    }
    if (/https?:\/\//i.test(briefing.mainText) || /\bwww\./i.test(briefing.mainText) || briefing.mainText.includes("@")) {
      throw new Error(`${briefing.date} should not speak a URL or an email address.`);
    }
    if (/<[^>]+>/.test(briefing.mainText) || /[&<>]/.test(briefing.mainText)) {
      throw new Error(`${briefing.date} should be plain text.`);
    }
    if (/\p{Extended_Pictographic}/u.test(briefing.mainText)) {
      throw new Error(`${briefing.date} should not include emoji.`);
    }
    for (const story of briefing.stories) {
      if (!briefing.mainText.includes(`in ${story.place}:`)) {
        throw new Error(`${briefing.date} should name ${story.place}.`);
      }
      if (!briefing.mainText.toLowerCase().includes(`reported by ${story.sourceName.toLowerCase()}`)) {
        throw new Error(`${briefing.date} should credit ${story.sourceName}.`);
      }
      if (briefing.date !== latest.date && story.slug && published.find((item) => item.slug === story.slug)?.date !== briefing.date) {
        throw new Error(`${briefing.date} should only speak stories from that date.`);
      }
    }
    if (!urls.has(absoluteUrl(briefing.path))) throw new Error(`The sitemap should include ${briefing.path}.`);
    if (!indexableBriefings(briefings).some((item) => item.date === briefing.date)) {
      throw new Error(`${briefing.date} should be indexable.`);
    }
  }

  for (const [date, count] of counts) {
    if (count >= 5 || date === latest.date) continue;
    if (briefings.some((briefing) => briefing.date === date) || urls.has(absoluteUrl(`${BRIEFING_PATH}/${date}`))) {
      throw new Error(`${date} does not have five stories and should not be indexed.`);
    }
  }

  const earlier = briefings.filter((briefing) => briefing.date !== latest.date);
  const sample = earlier[earlier.length - 1];
  if (sample) {
    const day = published.filter((story) => story.date === sample.date);
    const expected = selectWebStoryStories(day).map((story) => story.slug).join();
    if (sample.stories.map((story) => story.slug).join() !== expected) {
      throw new Error(`${sample.date} should use the daily Top 5 selector.`);
    }
  }

  const alexaBriefingDays = alexaBriefings(briefings, today);
  const alexa = alexaFeedItems(alexaBriefingDays);
  if (alexa.length < 1 || alexa.length > ALEXA_ITEM_LIMIT) {
    throw new Error(`The Alexa feed should have 1 to ${ALEXA_ITEM_LIMIT} items.`);
  }
  if (alexa[0]?.uid !== latest.uid) throw new Error("The Alexa feed should lead with the latest briefing.");
  const cutoff = addDays(today, -(ALEXA_MAX_AGE_DAYS - 1));
  const heard = new Set<string>();
  let previousStamp = Number.POSITIVE_INFINITY;
  for (const [index, item] of alexa.entries()) {
    const day = alexaBriefingDays[index];
    if (!day || day.date < cutoff) throw new Error("The Alexa feed should stay inside seven days.");
    if (index > 0 && day.date > alexaBriefingDays[index - 1].date) {
      throw new Error("Alexa items should run from newest to oldest.");
    }
    const keys = Object.keys(item).sort().join(",");
    if (keys !== "mainText,redirectionUrl,titleText,uid,updateDate") {
      throw new Error(`Alexa item ${item.uid} has unexpected fields: ${keys}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(item.updateDate)) {
      throw new Error(`Alexa updateDate should be UTC ISO: ${item.updateDate}`);
    }
    const stamp = Date.parse(item.updateDate);
    if (Number.isNaN(stamp) || stamp > Date.now() || stamp >= previousStamp) {
      throw new Error("Alexa update dates should be in the past and newest first.");
    }
    previousStamp = stamp;
    if (!item.redirectionUrl.startsWith(`${siteConfig.url}/briefing/`)) {
      throw new Error("Alexa redirectionUrl should be the briefing page.");
    }
    if (item.mainText.length >= ALEXA_MAIN_TEXT_LIMIT) throw new Error("Alexa mainText is too long.");
    for (const story of day.stories) {
      if (heard.has(story.slug)) throw new Error(`Alexa feed repeats ${story.slug}.`);
      heard.add(story.slug);
    }
  }

  const parsed = JSON.parse(renderAlexaFeed(alexa)) as unknown[];
  if (!Array.isArray(parsed) || parsed.length !== alexa.length) throw new Error("Alexa JSON should be an array of items.");
  if (renderAlexaFeed(alexa).includes("streamUrl")) throw new Error("The Alexa feed should be text only.");

  const rss = renderBriefingRss(briefings);
  if (!rss.startsWith("<?xml") || !rss.includes("<rss version=\"2.0\">")) throw new Error("The briefing feed should be RSS.");
  if ((rss.match(/<item>/g) ?? []).length !== briefings.length) throw new Error("The RSS feed should list every briefing day.");
  if (!rss.includes(`<link>${absoluteUrl(latest.path)}</link>`)) throw new Error("The RSS feed should link the latest briefing.");
  if (rss.includes("xmlns:nb") || rss.includes("xmlns:snf") || rss.includes("<enclosure")) {
    throw new Error("The briefing RSS should stay plain.");
  }

  if (!feedCatalog().some((group) => group.feeds.some((feed) => feed.path === BRIEFING_RSS_PATH))) {
    throw new Error("The feeds page catalog should include the briefing RSS.");
  }
  const feedsPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/feeds/page.tsx"), "utf8");
  const footer = fs.readFileSync(path.join(process.cwd(), "components/footer.tsx"), "utf8");
  if (!feedsPage.includes("BRIEFING_PATH")) throw new Error("The feeds page should link to /briefing.");
  if (!footer.includes("BRIEFING_PATH")) throw new Error("The footer should link to /briefing.");
  const cache = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!cache.includes(BRIEFING_RSS_PATH) || !cache.includes(BRIEFING_ALEXA_PATH)) {
    throw new Error("Feed cache headers should cover the briefing feeds.");
  }

  console.log(`Daily briefing: ${briefings.length} days, Alexa items ${alexa.length}, latest ${latest.mainText.length} characters.`);
}


function assertBedtime() {
  function gentle(slug: string, category: string, date = "2026-09-01"): BedtimeCandidate {
    return {
      slug,
      title: `Neighbors shared a calm ${slug} afternoon`,
      dek: "People spent a quiet afternoon together and left the place a little kinder than they found it.",
      date,
      category,
      city: "Boise",
      country: "US",
      state: "ID",
      tags: category === "animals" ? ["birds", "parks"] : ["kindness"],
      kidFriendly: true,
      kidSummary: "People spent a quiet afternoon together. They left the place a little kinder than they found it.",
      sourceName: "Example News",
      sourceUrl: "https://example.com/story",
      image: "/images/stories/example.webp",
      imageAlt: "A calm afternoon outside",
    };
  }

  const garden = gentle("garden", "community");
  if (bedtimeBlockReason(garden)) throw new Error("A calm garden story should be eligible for bedtime.");
  if (bedtimeReadAloud({ ...garden, kidSummary: undefined }) !== garden.dek) {
    throw new Error("Bedtime should fall back to the dek when the kid summary is missing.");
  }
  const rescue = gentle("well-dog", "animals");
  rescue.title = "A puppy was rescued from a well";
  rescue.dek = "Neighbors heard a puppy and it was rescued from a well.";
  rescue.kidSummary = "A puppy was rescued from a well and wrapped in a blanket.";
  if (bedtimeBlockReason(rescue) !== "rescue from danger") throw new Error("A well rescue should stay off bedtime.");
  const illness = gentle("ward", "health-tech");
  illness.kidSummary = "A hospital opened a quiet room for families.";
  if (bedtimeBlockReason(illness) !== "illness") throw new Error("A hospital story should stay off bedtime.");
  const fire = gentle("blaze", "heroes");
  fire.kidSummary = "A crew put out a small fire before supper.";
  if (bedtimeBlockReason(fire) !== "fire") throw new Error("A fire story should stay off bedtime.");
  const scary = gentle("alarm", "community");
  scary.title = "Neighbors helped after a shooting";
  scary.kidSummary = "Neighbors helped after a shooting and sat together.";
  if (!bedtimeBlockReason(scary)) throw new Error("A violent story should stay off bedtime.");
  if (!bedtimeBlockReason({ ...garden, kidFriendly: false })) throw new Error("A story that is not kid-friendly should stay off bedtime.");
  const question = pillowQuestion("animals", "2026-12-12");
  if (!question || question.toLowerCase().includes("whale") || question.includes(garden.title)) {
    throw new Error("A pillow question should be a generic category prompt.");
  }
  if (BEDTIME_GOODNIGHT !== "Goodnight. The story can rest until morning.") {
    throw new Error("The goodnight line should stay a soft sign-off.");
  }

  const animals = [0, 1, 2, 3].map((index) => gentle(`animal-${index}`, "animals"));
  const tech = gentle("device", "health-tech");
  const favored = buildBedtimeSchedule([...animals, tech], { pins: {}, exclude: [] }, "2026-10-11", "2026-10-07");
  const favoredSlugs = favored.nights.map((night) => night.story.slug);
  if (favoredSlugs.filter((slug) => slug.startsWith("animal-")).length < 4) {
    throw new Error(`Bedtime should favor animals before other categories. Got ${favoredSlugs.join(", ")}.`);
  }

  const pool = ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india", "juliet", "kilo", "lima"].map((slug, index) =>
    gentle(slug, index % 2 === 0 ? "animals" : "community"),
  );
  const pinned = buildBedtimeSchedule(pool, { pins: { "2026-10-07": "bravo" }, exclude: [] }, "2026-10-12", "2026-10-07");
  if (pinned.errors.length) throw new Error(`A valid pin should not error. ${pinned.errors.join("; ")}`);
  if (pinned.nights[0]?.story.slug !== "bravo" || !pinned.nights[0].pinned) throw new Error("A pin should choose that story for the night.");
  const again = buildBedtimeSchedule(pool, { pins: { "2026-10-07": "bravo" }, exclude: [] }, "2026-10-12", "2026-10-07");
  if (pinned.nights.map((night) => night.story.slug).join() !== again.nights.map((night) => night.story.slug).join()) {
    throw new Error("The same bedtime inputs should pick the same stories.");
  }
  const blockedPin = buildBedtimeSchedule([...pool, rescue], { pins: { "2026-10-07": "well-dog" }, exclude: [] }, "2026-10-07", "2026-10-07");
  if (!blockedPin.errors.some((error) => error.includes("bedtime filter"))) throw new Error("A pin cannot bypass the bedtime filter.");
  if (blockedPin.nights.some((night) => night.story.slug === "well-dog")) throw new Error("A blocked pin was still used.");
  const excluded = buildBedtimeSchedule(pool, { pins: {}, exclude: ["bravo"] }, "2026-10-09", "2026-10-07");
  if (excluded.nights.some((night) => night.story.slug === "bravo")) throw new Error("An excluded story should not be read at bedtime.");
  const repeat = buildBedtimeSchedule(pool, { pins: { "2026-10-07": "bravo", "2026-10-10": "bravo" }, exclude: [] }, "2026-10-10", "2026-10-07");
  if (!repeat.errors.some((error) => error.includes(`${BEDTIME_GAP_DAYS}`))) {
    throw new Error("A pin should not repeat a story inside 60 nights.");
  }
  if (repeat.nights.filter((night) => night.story.slug === "bravo").length > 1) {
    throw new Error("A repeated pin should not be used twice inside the gap.");
  }

  const many = Array.from({ length: 120 }, (_, index) => gentle(`story-${index}`, index % 3 === 0 ? "animals" : index % 3 === 1 ? "community" : "heroes"));
  const long = buildBedtimeSchedule(many, { pins: {}, exclude: [] }, "2026-12-20", "2026-10-07");
  if (long.errors.length) throw new Error(`A large gentle pool should fill every night. ${long.errors[0]}`);
  const seen = new Map<string, string>();
  for (const night of long.nights) {
    const previous = seen.get(night.story.slug);
    if (previous) {
      const gap = (Date.parse(`${night.date}T00:00:00Z`) - Date.parse(`${previous}T00:00:00Z`)) / 86_400_000;
      if (gap < BEDTIME_GAP_DAYS) throw new Error(`${night.story.slug} repeated after ${gap} nights.`);
    }
    seen.set(night.story.slug, night.date);
  }

  if (!isBedtimeIndexable("2026-12-12", "2026-12-12") || !isBedtimeIndexable("2026-11-13", "2026-12-12")) {
    throw new Error("Tonight and the previous 29 nights should be indexable.");
  }
  if (isBedtimeIndexable("2026-11-12", "2026-12-12") || isBedtimeIndexable("2026-12-13", "2026-12-12")) {
    throw new Error("Nights older than 30 days, and future nights, should be noindex.");
  }

  const editor = loadBedtimeEditor();
  if (!editor.pins || !Array.isArray(editor.exclude)) throw new Error("data/bedtime-pins.json should have pins and an exclude list.");
  const published = getPublishedStories();
  const schedule = getBedtimeSchedule(published);
  if (schedule.errors.length) throw new Error(`Bedtime schedule: ${schedule.errors.slice(0, 4).join("; ")}`);
  const gentleCount = published.filter((story) => !bedtimeBlockReason(story)).length;
  if (gentleCount < BEDTIME_GAP_DAYS + 1) throw new Error(`Bedtime needs more than ${BEDTIME_GAP_DAYS} gentle stories, found ${gentleCount}.`);
  const upcoming = upcomingBedtime(7, published);
  if (upcoming.length !== 7) throw new Error(`Expected 7 upcoming bedtime nights, got ${upcoming.length}.`);
  for (const night of upcoming) {
    if (bedtimeBlockReason(night.story)) throw new Error(`${night.date} picked a blocked story, ${night.story.slug}.`);
    if (!night.readAloud || night.question.length < 12) throw new Error(`${night.date} is missing its read-aloud or pillow question.`);
  }
  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(BEDTIME_PATH))) throw new Error("The sitemap should include /bedtime.");
  for (const night of indexableBedtimeNights(published)) {
    if (!urls.has(absoluteUrl(night.path))) throw new Error(`The sitemap should include ${night.path}.`);
  }
  for (const night of bedtimePages(published)) {
    if (!isBedtimeIndexable(night.date, upcoming[0]?.date ?? night.date) && urls.has(absoluteUrl(night.path))) {
      throw new Error(`${night.path} is older than 30 days and should stay out of the sitemap.`);
    }
  }

  const view = fs.readFileSync(path.join(process.cwd(), "components/bedtime-story.tsx"), "utf8");
  const landing = fs.readFileSync(path.join(process.cwd(), "app/(site)/bedtime/page.tsx"), "utf8");
  const dated = fs.readFileSync(path.join(process.cwd(), "app/(site)/bedtime/[date]/page.tsx"), "utf8");
  const filter = fs.readFileSync(path.join(process.cwd(), "lib/bedtime.ts"), "utf8");
  for (const needle of ["EmailSignup", "Read it to me", "BEDTIME_GOODNIGHT", "The full story, for grown-ups", "bedtime-email", "Print this story"]) {
    if (!view.includes(needle)) throw new Error(`The bedtime page is missing ${needle}.`);
  }
  if (!landing.includes("JsonLd") || !dated.includes("JsonLd")) throw new Error("Bedtime pages should render Article schema.");
  if (!dated.includes("isBedtimeIndexable") || !filter.includes("index: false")) {
    throw new Error("Older bedtime nights should be noindex.");
  }
  const copy = [view, landing, dated].join("\n");
  if (copy.includes("Jane ") || copy.includes("By John")) throw new Error("Bedtime copy should use the public masthead, not a personal name.");
  for (const file of ["components/footer.tsx", "components/header.tsx", "app/(site)/kids/browse.tsx"]) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("BEDTIME_PATH")) throw new Error(`${file} should link Tonight's Good News.`);
  }
  console.log(`Bedtime: ${gentleCount} gentle stories, ${schedule.nights.length} nights, tonight ${upcoming[0]?.story.slug}.`);
}

function assertLargePrint() {
  const ranked = selectLargePrintStories(
    [
      { slug: "b", top5: 2 },
      { slug: "a", top5: 1 },
      { slug: "c" },
      { slug: "d" },
      { slug: "e" },
      { slug: "f" },
    ],
    (story) => story.slug === "c",
  );
  if (ranked.map((story) => story.slug).join() !== "a,b,d,e,f") {
    throw new Error(`Large print should follow Top 5 order and skip a blocked story, got ${ranked.map((story) => story.slug).join()}.`);
  }
  const plain = selectLargePrintStories([{ slug: "b" }, { slug: "a" }, { slug: "draft", draft: true }, { slug: "c" }]);
  if (plain.map((story) => story.slug).join() !== "b,a,c") {
    throw new Error("With no Top 5 ranks, large print should keep the day's existing order.");
  }
  if (selectLargePrintStories(Array.from({ length: 8 }, (_, index) => ({ slug: `s${index}` }))).length !== LARGE_PRINT_COUNT) {
    throw new Error("A large-print sheet should stop at five stories.");
  }

  const wholesome = {
    slug: "garden",
    title: "Neighbors planted a library garden",
    dek: "Volunteers in Boise planted a garden beside the library and left the gate open.",
    date: "2026-10-02",
    city: "Boise",
    country: "US",
    state: "ID",
    category: "kindness",
    sourceName: "Example News",
    sourceUrl: "https://example.com/garden",
    kidFriendly: true,
    kidSummary:
      "Neighbors in Boise planted a garden next to the library. The gate stays open so anyone can visit. The plants are herbs and flowers.",
  };
  if (largePrintBlocked(wholesome)) throw new Error("A kid-friendly garden story should stay on the large-print sheet.");
  if (!largePrintBlocked({ ...wholesome, kidFriendly: false, kidSummary: undefined })) {
    throw new Error("A story that is not marked for classrooms should stay off the large-print sheet.");
  }
  if (!largePrintBlocked({ ...wholesome, title: "A senator won the election", dek: "The ballot count ended and the candidate thanked voters." })) {
    throw new Error("A political story should stay off the large-print sheet.");
  }
  if (!largePrintBlocked({ ...wholesome, title: "Neighbors helped after a shooting" })) {
    throw new Error("A violent story should stay off the large-print sheet.");
  }
  if (largePrintPlace({ city: "Boise", state: "ID", country: "US" }) !== "Boise, Idaho") {
    throw new Error("A U.S. large-print line should name the city and state.");
  }
  if (largePrintPlace({ city: "Beijing", country: "CN", place: "Fengtai" }) !== "Beijing, China") {
    throw new Error("A large-print line outside the U.S. should name the city and country.");
  }
  if (largePrintEditionTitle("2026-11-02") !== "Large-Print Good News for Seniors, November 2, 2026") {
    throw new Error("Large-print titles should name the audience and the date.");
  }

  const published = getPublishedStories();
  const editions = listLargePrintEditions(published);
  if (!editions.length) throw new Error("Large print should build an edition from published stories.");
  for (const edition of editions) {
    const day = published.filter((story) => story.date === edition.date).sort(compareStories);
    const eligible = day.filter((story) => !largePrintBlocked(story));
    const picked = edition.stories.map((story) => story.slug).join();
    const expected = getTop5(eligible).map((story) => story.slug).join();
    if (picked !== expected) throw new Error(`${edition.date} should match the daily Top 5 on stories that pass the filter.`);
    if (edition.stories.length > LARGE_PRINT_COUNT) throw new Error(`${edition.date} has more than five stories.`);
    if (edition.stories.some((story) => largePrintBlocked(story))) throw new Error(`${edition.date} includes a filtered story.`);
    if (edition.indexable !== edition.stories.length >= LARGE_PRINT_INDEX_MIN) {
      throw new Error(`${edition.date} index flag does not match the story count.`);
    }
    for (const story of edition.stories) {
      if (story.dek.trim().length < 20) throw new Error(`${story.slug} is missing its summary.`);
      if (!largePrintPlace(story)) throw new Error(`${story.slug} is missing a place.`);
      if (!story.sourceName) throw new Error(`${story.slug} is missing a source.`);
    }
  }
  const today = mountainDay();
  const featured = pickFeaturedLargePrint(editions, today);
  if (!featured) throw new Error("Large print needs a landing edition.");
  if (editions.some((edition) => edition.date === today) && featured.date !== today) {
    throw new Error("The large-print landing page should render today's edition when that day has stories.");
  }
  if (!editions.some((edition) => edition.date === today) && featured.date > today) {
    throw new Error("The landing edition should not skip to a future date.");
  }
  const indexable = editions.filter((edition) => edition.indexable);
  if (!indexable.length) throw new Error("At least one large-print date should be full enough to index.");
  const thin = editions.find((edition) => !edition.indexable);
  if (!thin) throw new Error("The archive should keep a thin large-print date so it can stay out of the sitemap.");

  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(LARGE_PRINT_PATH))) throw new Error("The sitemap should include /large-print.");
  if (!urls.has(absoluteUrl(LARGE_PRINT_ABOUT_PATH))) throw new Error("The sitemap should include /large-print/about.");
  for (const edition of editions) {
    const listed = urls.has(absoluteUrl(edition.path));
    if (edition.indexable && !listed) throw new Error(`The sitemap should include ${edition.path}.`);
    if (!edition.indexable && listed) throw new Error(`The sitemap should leave out thin ${edition.path}.`);
  }

  const linked = [
    "components/footer.tsx",
    "app/(site)/kids/print/page.tsx",
    "app/(site)/kids/browse.tsx",
    "app/(site)/kids/place-browse.tsx",
    "app/(site)/classroom/page.tsx",
    "app/(site)/classroom/week/[start]/page.tsx",
    "app/(site)/morning-announcements/page.tsx",
    "app/(site)/morning-announcements/[date]/page.tsx",
    "app/(site)/kindness-ambassadors/certificate/page.tsx",
  ];
  for (const file of linked) {
    const text = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!text.includes("LARGE_PRINT_PATH")) throw new Error(`${file} should link to the large-print edition.`);
  }
  const about = fs.readFileSync(path.join(process.cwd(), "app/(site)/large-print/about/page.tsx"), "utf8");
  for (const needle of ["/subscribe", "/submit", "/contact", "contactEmail", "Free to print and share", "each morning"]) {
    if (!about.includes(needle)) throw new Error(`The large-print about page is missing ${needle}.`);
  }
  if (about.includes("Jane ") || about.includes("By John")) throw new Error("The large-print about page should not use a personal name.");
  const datePage = fs.readFileSync(path.join(process.cwd(), "app/(site)/large-print/[date]/page.tsx"), "utf8");
  if (!datePage.includes("index: false")) throw new Error("Thin large-print dates should be noindex.");
  const sheet = fs.readFileSync(path.join(process.cwd(), "components/large-print-sheet.tsx"), "utf8");
  for (const needle of ["Print this page", "Read aloud", "largePrintListenSegments", "story.dek", "lp-run-head", "lp-run-foot"]) {
    if (!sheet.includes(needle)) throw new Error(`The large-print sheet is missing ${needle}.`);
  }
  console.log(`Large print: ${editions.length} dates, ${indexable.length} indexable, landing ${featured.date}.`);
}

function assertTop5Card() {
  const today = mountainDay();
  const published = getPublishedStories().filter((story) => story.date <= today);
  const card = buildTop5Card({ stories: published, today });
  const homepage = getTop5(published).map((story) => story.slug).join();
  if (card.stories.map((story) => story.slug).join() !== homepage) {
    throw new Error("Today's share card should use the same Top 5 as the homepage.");
  }
  if (card.query || card.fallback || card.archive) throw new Error("The default card should be today's edition.");
  if (card.stories.length !== 5) throw new Error("The card should list five headlines.");
  if (!card.view.readLine.includes(siteConfig.domain)) throw new Error("The card should point readers at the site.");
  if (!card.view.emailLine.toLowerCase().includes("email")) throw new Error("The card should mention the email edition.");
  if (!card.alt.includes(card.stories[0]?.title ?? "missing") || !card.alt.includes("5. ")) {
    throw new Error("The image alt text should list the five headlines.");
  }
  for (const line of card.view.lines) {
    if (line.title.length > TOP5_CARD_HEADLINE_MAX + 1) throw new Error("A card headline is longer than two lines.");
  }

  const future = buildTop5Card({ requested: "2999-01-01", stories: published, today });
  if (!future.fallback || future.date !== card.date) throw new Error("A future date should fall back to today.");
  const garbage = buildTop5Card({ requested: "not-a-date", stories: published, today });
  if (!garbage.fallback || garbage.date !== card.date) throw new Error("An invalid date should fall back to today.");
  const early = buildTop5Card({ requested: "2020-01-01", stories: published, today });
  if (!early.fallback || early.date !== card.date) throw new Error("A date outside the archive should fall back to today.");

  const past = [...new Set(published.map((story) => story.date))]
    .filter((date) => date < card.date)
    .reverse()
    .find((date) => selectWebStoryStories(published.filter((story) => story.date === date)).length >= 5);
  if (!past) throw new Error("The archive should include an earlier day with five stories.");
  const older = buildTop5Card({ requested: past, stories: published, today });
  if (older.fallback || older.date !== past || !older.archive || !older.query) {
    throw new Error("A past archive date should render that day.");
  }
  const olderExpected = selectWebStoryStories(published.filter((story) => story.date === past))
    .slice(0, 5)
    .map((story) => story.slug)
    .join();
  if (older.stories.map((story) => story.slug).join() !== olderExpected) {
    throw new Error("A past card should use that day's Top 5 selector.");
  }

  const share = top5CardShareUrl(older.sharePath);
  for (const part of ["utm_source=groupchat", "utm_medium=share", "utm_campaign=top5-card", `date=${past}`]) {
    if (!share.includes(part)) throw new Error(`Shared links should include ${part}.`);
  }
  if (/sms:\+?\d/.test(share) || share.includes("tel:")) throw new Error("Sharing should not collect a phone number.");
  const whatsApp = top5CardWhatsAppUrl(share, older.blurb);
  if (!whatsApp.startsWith("https://wa.me/?text=")) throw new Error("WhatsApp should be a wa.me link with no recipient.");
  const decoded = decodeURIComponent(whatsApp.slice("https://wa.me/?text=".length));
  if (!decoded.includes(share) || !decoded.startsWith(older.blurb)) {
    throw new Error("WhatsApp text should be one line plus the page link.");
  }

  const long = `${"Neighbors ".repeat(40)}opened a library`;
  const fitted = fitCardHeadline(long, TOP5_CARD_HEADLINE_MAX);
  if (!fitted.endsWith("…") || fitted.length > TOP5_CARD_HEADLINE_MAX + 1) {
    throw new Error("Long headlines should truncate with an ellipsis.");
  }
  if (fitCardHeadline("Short title", TOP5_CARD_HEADLINE_MAX) !== "Short title") {
    throw new Error("Short headlines should stay whole.");
  }

  const urls = new Set(sitemap().map((entry) => entry.url));
  if (!urls.has(absoluteUrl(TOP5_CARD_PATH))) throw new Error("The sitemap should include the Top 5 card page.");
  if ([...urls].some((url) => url.includes("?date="))) throw new Error("Date variants should stay out of the sitemap.");

  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes('href="/today/card"') || !home.includes("Share today&apos;s Top 5 as an image")) {
    throw new Error("The homepage Top 5 should link the share card.");
  }
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/today/card/page.tsx"), "utf8");
  if (!page.includes("index: false") || !page.includes("siteConfig.editor.name") || !page.includes("card.alt")) {
    throw new Error("The card page should noindex date variants, credit the masthead, and describe the image.");
  }
  if (page.includes("Jane ") || page.includes("By John")) throw new Error("The card page should not use a personal name.");
  for (const file of [
    "app/(site)/today/card/page.tsx",
    "app/(site)/today/card.png/route.tsx",
    "app/(site)/today/card/og.png/route.tsx",
  ]) {
    const source = fs.readFileSync(path.join(process.cwd(), file), "utf8");
    if (!source.includes("export const revalidate = 3600")) {
      throw new Error(`${file} should revalidate hourly with a literal segment config.`);
    }
  }
  const actions = fs.readFileSync(path.join(process.cwd(), "components/top5-card-actions.tsx"), "utf8");
  for (const needle of ["navigator.canShare", "Download image", "Copy link", "whatsAppUrl", "fetch(imagePath)"]) {
    if (!actions.includes(needle)) throw new Error(`The share buttons are missing ${needle}.`);
  }
  const shareButtons = fs.readFileSync(path.join(process.cwd(), "components/share-buttons.tsx"), "utf8");
  if (!shareButtons.includes('href="/today/card"')) throw new Error("Story share buttons should link the Top 5 image.");
  console.log(`Top 5 card: ${card.date} (${card.stories.map((story) => story.slug).join(", ")}).`);
}

function assertClassroomCountdown() {
  if (COUNTDOWN_PREVIEW) throw new Error("COUNTDOWN_PREVIEW must stay false so the countdown is not indexed early.");
  if (COUNTDOWN_TIME_ZONE !== "America/Denver") throw new Error("The countdown clock should be America/Denver.");
  if (COUNTDOWN_SIZE !== 10 || COUNTDOWN_SECONDS !== 60) throw new Error("The countdown is 10 stories at 60 seconds each.");
  const edition = COUNTDOWN_EDITIONS.find((item) => item.year === 2026);
  if (!edition || edition.publishOn !== "2026-12-14" || edition.schoolDays.join() !== "2026-12-18,2026-12-19") {
    throw new Error("The 2026 countdown should publish on December 14 and name December 18 and 19 as the school days.");
  }
  const before = new Date("2026-12-14T06:59:00Z");
  const open = new Date("2026-12-14T07:00:00Z");
  if (countdownIndexable(2026, { now: before }) || countdownLinked({ now: before })) {
    throw new Error("The countdown should stay noindex and unlinked before December 14, Mountain Time.");
  }
  if (!countdownIndexable(2026, { now: open }) || !countdownLinked({ now: open })) {
    throw new Error("The countdown should be indexable and linked on December 14, Mountain Time.");
  }
  const lastSchoolDay = new Date("2026-12-19T19:00:00Z");
  const afterSchoolDays = new Date("2026-12-20T07:00:00Z");
  if (!countdownIndexable(2026, { now: lastSchoolDay }) || !countdownLinked({ now: lastSchoolDay })) {
    throw new Error("The countdown should stay indexable and linked through December 19, Mountain Time.");
  }
  if (countdownIndexable(2026, { now: afterSchoolDays }) || countdownLinked({ now: afterSchoolDays }) || !countdownSeasonOver(2026, { now: afterSchoolDays })) {
    throw new Error("The countdown should be noindex and unlinked after December 19, Mountain Time.");
  }
  if (countdownIndexable(2026, { now: before, preview: true }) !== true) {
    throw new Error("The preview flag should be able to open the gate in a test.");
  }
  const renderedTitle = `${COUNTDOWN_TITLE} · ${siteConfig.name}`;
  if (COUNTDOWN_TITLE.length > 60 || renderedTitle.length > 60) {
    throw new Error(`Countdown title is too long (${renderedTitle.length}).`);
  }
  if (COUNTDOWN_DESCRIPTION.length > 160 || COUNTDOWN_DESCRIPTION.length < 50) {
    throw new Error(`Countdown description length should stay under 160 (${COUNTDOWN_DESCRIPTION.length}).`);
  }
  if (countdownCurrentPath("2026-12-07") !== "/classroom/countdown/2026") {
    throw new Error("The countdown index should redirect to 2026.");
  }

  const countdown = getClassroomCountdown(2026);
  if (countdown.stories.length !== 10) throw new Error("The countdown should list 10 stories.");
  if (countdown.stories.map((pick) => pick.rank).join() !== "10,9,8,7,6,5,4,3,2,1") {
    throw new Error("The countdown should rank from 10 down to 1.");
  }
  const review = new Set(getYearInReview(2026).stories.map((story) => story.slug));
  const kids = new Set(getKidStories().filter((story) => story.date.startsWith("2026-")).map((story) => story.slug));
  for (const lane of COUNTDOWN_LANES) {
    const count = countdown.stories.filter((pick) => pick.lane === lane).length;
    if (count < 2) throw new Error(`The countdown should have two ${lane} stories. It has ${count}.`);
  }
  if (!countdown.stories.some((pick) => pick.lane === "science" && isCountdownSpace(pick.story))) {
    throw new Error("The countdown should include a space story.");
  }
  for (const pick of countdown.stories.filter((item) => item.lane === "kids")) {
    if (!isCountdownKidsDoingGood(pick.story)) throw new Error(`${pick.story.slug} is not kids doing good.`);
  }
  const countries = new Set(countdown.stories.filter((pick) => pick.story.country !== "US").map((pick) => pick.story.country));
  if (countries.size < 3) throw new Error("The countdown should include world stories from several countries.");
  for (const pick of countdown.stories) {
    const { story } = pick;
    if (!story.date.startsWith("2026-") || story.draft) throw new Error(`${story.slug} is not a published 2026 story.`);
    if (!review.has(story.slug) && !kids.has(story.slug)) {
      throw new Error(`${story.slug} is not a Year in Review pick or a kids-feed story.`);
    }
    const reason = countdownBlockReason(story);
    if (reason) throw new Error(`${story.slug} failed the kid-safe filter (${reason}).`);
    const prompt = countdownPrompt(story);
    if (!story.kidQuestions?.includes(prompt.text)) throw new Error(`${story.slug} should use its own discussion question.`);
    const read = countdownReadAloud(story);
    const line = countdownOneLiner(story);
    const summary = story.kidSummary ?? "";
    if (!summary.includes(read) && read !== story.dek) throw new Error(`${story.slug} read-aloud is not the kid summary or the dek.`);
    if (!summary.includes(line) && line !== story.dek) throw new Error(`${story.slug} handout line is not the kid summary or the dek.`);
    if (pick.pinned) throw new Error("The shipped pin list should stay empty so the automatic ten are the page.");
  }

  const pool = { yearInReview: review, kids };
  const published = getPublishedStories();
  const rejected = published.find((story) => story.date.startsWith("2026-") && kids.has(story.slug) && countdownBlockReason(story));
  if (!rejected) throw new Error("Expected a 2026 kids story the countdown filter rejects.");
  const blocked = buildClassroomCountdown(published, { pins: [rejected.slug], exclude: [] }, 2026, pool);
  if (!blocked.errors.some((error) => error.includes(rejected.slug) && error.includes("blocked"))) {
    throw new Error("A pin should not bypass the kid-safe filter.");
  }
  if (blocked.stories.some((pick) => pick.story.slug === rejected.slug)) {
    throw new Error("A blocked pin should stay off the countdown.");
  }
  const pinned = buildClassroomCountdown(published, { pins: ["leicester-bepicolombo"], exclude: [] }, 2026, pool);
  if (pinned.errors.length) throw new Error(pinned.errors.join("; "));
  if (pinned.stories[0]?.story.slug !== "leicester-bepicolombo" || pinned.stories[0]?.rank !== 10) {
    throw new Error("The first pin should be rank 10, the first slide.");
  }
  const droppedSlug = countdown.stories[0]?.story.slug;
  if (!droppedSlug) throw new Error("The countdown is empty.");
  const dropped = buildClassroomCountdown(published, { pins: [], exclude: [droppedSlug] }, 2026, pool);
  if (dropped.stories.some((pick) => pick.story.slug === droppedSlug)) {
    throw new Error("An excluded story should stay off the automatic countdown.");
  }
  let duplicate = false;
  try {
    parseCountdownEditorConfig({ pins: ["leicester-bepicolombo", "leicester-bepicolombo"], exclude: [] });
  } catch {
    duplicate = true;
  }
  if (!duplicate) throw new Error("Duplicate countdown pins should fail.");

  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/countdown/[year]/page.tsx"), "utf8");
  const presenter = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/countdown/[year]/presenter.tsx"), "utf8");
  const handout = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/countdown/[year]/handout.tsx"), "utf8");
  const redirect = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/countdown/page.tsx"), "utf8");
  const classroom = fs.readFileSync(path.join(process.cwd(), "app/(site)/classroom/page.tsx"), "utf8");
  const kidsPage = fs.readFileSync(path.join(process.cwd(), "app/(site)/kids/browse.tsx"), "utf8");
  const sitemapSource = fs.readFileSync(path.join(process.cwd(), "app/sitemap.ts"), "utf8");
  for (const needle of [
    "Kindergarten through grade 8",
    "10 minutes",
    "Every story links to its original reporting",
    "siteConfig.editor.name",
    "countdownRobots",
    "COUNTDOWN_SECONDS",
  ]) {
    if (!page.includes(needle)) throw new Error(`The countdown page is missing ${needle}.`);
  }
  if (page.includes("Jane ") || presenter.includes("Jane ") || handout.includes("Jane ")) {
    throw new Error("The countdown should use the public masthead, not a personal name.");
  }
  if (!presenter.includes("ArrowRight") || !presenter.includes("Timer") || presenter.includes("<audio") || presenter.includes("autoplay") || presenter.includes("speechSynthesis")) {
    throw new Error("The presenter should advance with the keyboard and keep the timer quiet.");
  }
  if (!handout.includes("QrCode") || !handout.includes("Daily Top 5") || !handout.includes("/subscribe")) {
    throw new Error("The handout should include a QR code and the Daily Top 5 signup.");
  }
  if (handout.includes("<footer")) {
    throw new Error("The handout QR block should not be a footer element. Print styles hide the site footer.");
  }
  if (!presenter.includes(BINGO_PATH) && !page.includes("links.bingo")) {
    throw new Error("The last slide should link to Kindness Bingo.");
  }
  if (!page.includes("links.breakPack")) throw new Error("The last slide should link to the Holiday Break pack.");
  if (!redirect.includes("countdownCurrentPath")) throw new Error("The countdown index should redirect to the current year.");
  if (!classroom.includes("countdownLinked()") || !kidsPage.includes("countdownLinked()")) {
    throw new Error("The classroom and kids pages should link the countdown only after the gate opens.");
  }
  if (!sitemapSource.includes("countdownIndexable")) throw new Error("The sitemap should gate the countdown.");
  const urls = new Set(sitemap().map((entry) => entry.url));
  const listed = urls.has(absoluteUrl(countdownPath(2026)));
  if (listed !== countdownIndexable(2026)) {
    throw new Error("The sitemap should include the countdown only from December 14 through December 19, Mountain Time.");
  }
  console.log(`Classroom countdown 2026: ${countdown.stories.map((pick) => `${pick.rank} ${pick.lane} ${pick.story.slug}`).join("; ")}`);
}

function newYearFixture(partial: Partial<NewYearSource> & Pick<NewYearSource, "slug" | "country">): NewYearSource {
  return {
    title: "Neighbors opened a reading room for children",
    dek: "A verified account of people helping, with the original report linked for anyone who wants the details.",
    date: "2026-08-04",
    tags: ["kindness"],
    kidFriendly: true,
    imageAlt: "Children and a librarian smile over a stack of new books",
    ...partial,
  };
}

function assertNewYear() {
  if (NEW_YEAR_YEAR !== 2027 || NEW_YEAR_PATH !== "/new-year/2027") {
    throw new Error("The New Year edition should be 2027 at /new-year/2027.");
  }
  if (
    NEW_YEAR_BANNER_WINDOW.start !== "2026-12-30" ||
    NEW_YEAR_BANNER_WINDOW.end !== "2027-01-02" ||
    NEW_YEAR_BANNER_WINDOW.timeZone !== "America/Denver"
  ) {
    throw new Error("The New Year banner should run December 30, 2026 through January 2, 2027, America/Denver.");
  }
  if (newYearBannerVisible(new Date("2026-12-29T19:00:00Z")) || newYearBannerVisible(new Date("2026-12-30T06:59:00Z"))) {
    throw new Error("The New Year banner should stay off on December 29 in Denver.");
  }
  if (!newYearBannerVisible(new Date("2026-12-30T07:00:00Z")) || !newYearBannerVisible(new Date("2027-01-02T19:00:00Z"))) {
    throw new Error("The New Year banner should be on from December 30 through January 2 in Denver.");
  }
  if (newYearBannerVisible(new Date("2027-01-03T06:59:00Z")) === false || newYearBannerVisible(new Date("2027-01-03T07:00:00Z"))) {
    throw new Error("The New Year banner should stay up through January 2 and turn off on January 3 in Denver.");
  }
  const bannerCases: [string, string | null][] = [
    ["2026-12-29T19:00:00Z", null],
    ["2026-12-30T07:00:00Z", "new-year"],
    ["2027-01-01T19:00:00Z", "new-year"],
    ["2027-01-02T19:00:00Z", "new-year"],
    ["2027-01-03T07:00:00Z", null],
  ];
  for (const [iso, expected] of bannerCases) {
    const actual = activeHomepageBanner(new Date(iso));
    if (actual !== expected) throw new Error(`Homepage banner at ${iso}: expected ${expected}, got ${actual}.`);
  }
  if (NEW_YEAR_DESCRIPTION.length > 180) throw new Error("The New Year description should stay short enough for a search result.");
  if (NEW_YEAR_LIVE_NOTE !== "Check back as midnight moves around the world") {
    throw new Error("The pre-January note should invite readers to check back as midnight moves.");
  }

  const kiritimati = newYearInstant("Pacific/Kiritimati");
  const kiritimatiOffset = Math.round(timeZoneOffsetMs("Pacific/Kiritimati", kiritimati) / 60000);
  if (kiritimatiOffset !== 14 * 60) throw new Error(`Kiritimati should be UTC+14 at the new year. Got ${formatUtcOffset(kiritimatiOffset)}.`);
  if (kiritimati.toISOString() !== "2026-12-31T10:00:00.000Z") {
    throw new Error(`Kiritimati midnight should be 10:00 UTC on December 31. Got ${kiritimati.toISOString()}.`);
  }
  const aucklandOffset = Math.round(timeZoneOffsetMs("Pacific/Auckland", newYearInstant("Pacific/Auckland")) / 60000);
  if (aucklandOffset !== 13 * 60) throw new Error(`Auckland should be on NZDT (UTC+13) in January. Got ${formatUtcOffset(aucklandOffset)}.`);
  const sydneyOffset = Math.round(timeZoneOffsetMs("Australia/Sydney", newYearInstant("Australia/Sydney")) / 60000);
  if (sydneyOffset !== 11 * 60) throw new Error(`Sydney should be on AEDT (UTC+11) in January. Got ${formatUtcOffset(sydneyOffset)}.`);
  const londonOffset = Math.round(timeZoneOffsetMs("Europe/London", newYearInstant("Europe/London")) / 60000);
  if (londonOffset !== 0) throw new Error(`London should be on GMT in January. Got ${formatUtcOffset(londonOffset)}.`);

  const empty = { exclude: [], order: [], pins: {} };
  if (Object.keys(parseNewYearEditorConfig(empty)).length !== 3) throw new Error("An empty New Year file should keep exclude, order, and pins.");
  for (const value of [
    { exclude: ["Not A Slug"], order: [], pins: {} },
    { exclude: [], order: ["auckland", "auckland"], pins: {} },
    { exclude: [], order: [], pins: { noplace: "some-slug" } },
    { extra: true },
  ]) {
    let threw = false;
    try {
      parseNewYearEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`New Year config should reject ${JSON.stringify(value)}`);
  }

  const photo = newYearFixture({ slug: "nz-library", country: "NZ", city: "Auckland" });
  if (!hasPeopleMomentPhoto(photo)) throw new Error("A photo of children and a librarian should count as a people moment.");
  const shooting = newYearFixture({ slug: "nz-shooting", country: "NZ", city: "Auckland", title: "A shooting was stopped near the library" });
  const russia = newYearFixture({ slug: "ru-library", country: "RU", city: "Moscow", title: "A Moscow library stayed open for readers" });
  if (!newYearBlockReason(shooting) || newYearBlockReason(russia) !== "conflict-zone") {
    throw new Error("A shooting and a Russia story should stay off the New Year page.");
  }

  const older = newYearFixture({ slug: "nz-older", country: "NZ", city: "Auckland", date: "2025-06-01", kidFriendly: false, imageAlt: "A building" });
  const picked = buildNewYear([photo, older, shooting, russia], empty, new Date("2026-12-11T19:00:00Z"));
  const nz = picked.allStops.find((stop) => stop.id === "auckland");
  if (nz?.story?.slug !== "nz-library") throw new Error("The New Zealand stop should prefer the 2026 kid-friendly story.");
  if (picked.stories.some((story) => story.slug === "nz-shooting" || story.country === "RU")) {
    throw new Error("Blocked stories should not appear on the New Year page.");
  }
  const times = picked.allStops.map((stop) => Date.parse(stop.instant));
  for (let index = 1; index < times.length; index += 1) {
    const previous = times[index - 1] ?? 0;
    const current = times[index] ?? 0;
    if (!(current > previous)) throw new Error("Default New Year stops should stay in midnight order.");
  }
  const first = picked.allStops[0];
  if (first?.id !== "kiritimati" || first.mountain !== "Dec 31, 3:00 a.m. MT" || first.utc !== "Dec 31, 10:00 a.m. UTC") {
    throw new Error(`Kiritimati should read Dec 31, 3:00 a.m. MT and Dec 31, 10:00 a.m. UTC. Got ${first?.mountain} / ${first?.utc}.`);
  }
  if (picked.live.open || picked.live.note !== NEW_YEAR_LIVE_NOTE) {
    throw new Error("Before January 1 the live section should show the check-back note.");
  }
  if (picked.live.groups.length) throw new Error("Before January 1 the live section should not list stories.");

  const jan1ke = newYearFixture({ slug: "ke-jan1", country: "KE", city: "Nairobi", date: "2027-01-01", title: "Kenya neighbors planted trees on New Year's Day" });
  const jan2ke = newYearFixture({ slug: "ke-jan2", country: "KE", city: "Nairobi", date: "2027-01-02", title: "More Kenya neighbors planted trees the next day" });
  const jan1nz = newYearFixture({ slug: "nz-jan1", country: "NZ", city: "Wellington", date: "2027-01-01", title: "Wellington readers opened a free shelf" });
  const janShooting = newYearFixture({ slug: "ke-shooting", country: "KE", date: "2027-01-01", title: "A shooting was stopped in Nairobi" });
  const janRussia = newYearFixture({ slug: "ru-jan1", country: "RU", date: "2027-01-01", title: "A library stayed open on New Year's Day" });
  const live = buildNewYearLive([jan2ke, jan1nz, jan1ke, janShooting, janRussia], new Date("2027-01-01T19:00:00Z"));
  if (!live.open) throw new Error("The live section should open on January 1 in Denver.");
  if (live.groups.map((group) => group.code).join(",") !== "KE,NZ") {
    throw new Error(`January stories should group by country, newest first. Got ${live.groups.map((group) => group.code).join(",")}.`);
  }
  if (live.groups[0]?.stories.map((story) => story.slug).join(",") !== "ke-jan2,ke-jan1") {
    throw new Error("Kenya should list January 2 before January 1.");
  }
  if (live.groups.some((group) => group.stories.some((story) => story.slug === "ke-shooting" || story.country === "RU"))) {
    throw new Error("The live section should drop a shooting and a conflict-zone story.");
  }
  const before = buildNewYearLive([jan1ke], new Date("2026-12-31T19:00:00Z"));
  if (before.open || before.note !== NEW_YEAR_LIVE_NOTE || before.groups.length) {
    throw new Error("December 31 in Denver should still show the check-back note.");
  }
  const opened = buildNewYearLive([jan1ke], new Date("2027-01-01T07:00:00Z"));
  if (!opened.open || opened.groups[0]?.stories[0]?.slug !== "ke-jan1") {
    throw new Error("The live section should list a January 1 story once Denver reaches January 1.");
  }

  const badPin = buildNewYear([photo], { exclude: [], order: [], pins: { auckland: "missing", tokyo: "nz-library" } });
  if (!badPin.pinErrors.some((error) => error.includes("missing")) || !badPin.pinErrors.some((error) => error.includes("does not belong"))) {
    throw new Error(`Pin errors should name a missing slug and a story on the wrong stop. Got ${badPin.pinErrors.join(" | ")}`);
  }
  const blockedPin = buildNewYear([shooting], { exclude: [], order: [], pins: { auckland: "nz-shooting" } });
  if (!blockedPin.pinErrors.some((error) => error.includes("content filter"))) {
    throw new Error("A pin should not put a blocked story back.");
  }

  const page = getNewYear();
  if (page.stops.length < 12) throw new Error(`The New Year page should render at least 12 archive stories. Got ${page.stops.length}.`);
  const seen = new Set<string>();
  for (const stop of page.stops) {
    if (!stop.story) throw new Error(`${stop.place} is on the page without a story.`);
    if (seen.has(stop.story.slug)) throw new Error(`${stop.story.slug} is repeated on the New Year page.`);
    seen.add(stop.story.slug);
    if (newYearBlockReason(stop.story)) throw new Error(`${stop.story.slug} is on the page but matches the content filter.`);
    if (stop.story.draft) throw new Error(`${stop.story.slug} is a draft.`);
  }
  const archiveKi = page.allStops.find((stop) => stop.id === "kiritimati");
  if (archiveKi?.offsetMinutes !== 14 * 60) throw new Error("The Kiritimati stop should stay at UTC+14.");
  const intro = newYearIntro(page);
  if (!intro.includes("UTC+14") || !intro.includes("Kiritimati")) throw new Error("The intro should name Kiritimati at UTC+14.");
  if (page.dropped.length && !intro.includes("left off")) throw new Error("The intro should say when a stop was left off.");

  const schema = newYearJsonLd(page);
  const node = schema["@graph"][0] as { "@type": string | string[]; mainEntity?: { "@type"?: string; numberOfItems?: number } };
  const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
  if (!types.includes("Article") || !types.includes("CollectionPage") || node.mainEntity?.["@type"] !== "ItemList") {
    throw new Error("New Year schema should be an Article and a CollectionPage with an ItemList.");
  }
  if (node.mainEntity.numberOfItems !== page.stories.length) throw new Error("The New Year ItemList should count the stories on the page.");

  const report = formatNewYearGapReport(page);
  if (!report.includes("Dropped stops:")) throw new Error("The New Year gap report should list dropped stops.");
  for (const stop of page.allStops) {
    if (!report.includes(stop.place) || !report.includes(stop.mountain)) throw new Error(`The gap report should name ${stop.place} and its Mountain Time.`);
    if (!stop.story && !report.includes(`${stop.place} — ${stop.mountain} / ${stop.utc} / ${formatUtcOffset(stop.offsetMinutes)} — no candidate`)) {
      throw new Error(`${stop.place} has no story and the gap report should say so.`);
    }
  }
  console.log(report);

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(NEW_YEAR_PATH))) throw new Error("The sitemap should include /new-year/2027.");
  if (urls.some((url) => url.endsWith("/new-year") && !url.endsWith(NEW_YEAR_PATH))) {
    throw new Error("The /new-year redirect should stay out of the sitemap.");
  }
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("NEW_YEAR_PATH")) throw new Error("IndexNow should ping the New Year page.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("NewYearBanner")) throw new Error("The homepage should mount the New Year banner.");
  const world = fs.readFileSync(path.join(process.cwd(), "app/(site)/world/page.tsx"), "utf8");
  if (!world.includes('href="/new-year/2027"') || !world.includes("NewYearBanner")) {
    throw new Error("The world page should link the New Year page all year and mount its callout.");
  }
  const redirect = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!redirect.includes('source: "/new-year"') || !redirect.includes('destination: "/new-year/2027"')) {
    throw new Error("The /new-year redirect should point at /new-year/2027.");
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("## New Year: Midnight Around the World") || !docs.includes("data/new-year-2027.json") || !docs.includes("npm run new-year-gaps")) {
    throw new Error("ADDING_STORIES.md should document the New Year pins and the gap script.");
  }
  const source = fs.readFileSync(path.join(process.cwd(), "app/(site)/new-year/[year]/page.tsx"), "utf8");
  if (!source.includes("siteConfig.editor.name") || !source.includes("newYearJsonLd") || !source.includes("EmailSignup") || !source.includes("/year-in-review/2026")) {
    throw new Error("The New Year page should use the masthead byline, schema, the signup, and the year-in-review link.");
  }
  if (source.includes("Jane ") || source.includes("By John")) throw new Error("The New Year page should use the public masthead, not a personal name.");
  const banner = fs.readFileSync(path.join(process.cwd(), "components/new-year-banner.tsx"), "utf8");
  if (!banner.includes("activeHomepageBanner")) throw new Error("The New Year banner should use the single homepage banner.");
}

const stories = loadAllStories();

function solsticeFixture(partial: Partial<SolsticeSource> & Pick<SolsticeSource, "slug" | "country">): SolsticeSource {
  return {
    title: "A clear verified headline",
    dek: "Neighbors helped, and the original report is linked for anyone who wants the details.",
    date: "2026-11-02",
    tags: ["kindness"],
    alsoStates: [],
    ...partial,
  };
}

function assertSolstice() {
  if (SOLSTICE_YEAR !== 2026 || SOLSTICE_PATH !== "/solstice/2026") {
    throw new Error("The solstice edition should be 2026 at /solstice/2026.");
  }
  if (
    SOLSTICE_BANNER_WINDOW.start !== "2026-12-18" ||
    SOLSTICE_BANNER_WINDOW.end !== "2026-12-23" ||
    SOLSTICE_BANNER_WINDOW.timeZone !== "America/Denver"
  ) {
    throw new Error("The solstice banner should run December 18 through 23, 2026, America/Denver.");
  }
  if (solsticeBannerVisible(new Date("2026-12-18T06:30:00Z")) || !solsticeBannerVisible(new Date("2026-12-18T07:30:00Z"))) {
    throw new Error("The solstice banner should turn on at December 18 in Denver.");
  }
  if (!solsticeBannerVisible(new Date("2026-12-23T19:00:00Z")) || !solsticeBannerVisible(new Date("2026-12-24T06:30:00Z"))) {
    throw new Error("The solstice banner should stay up through December 23 in Denver.");
  }
  if (solsticeBannerVisible(new Date("2026-12-24T07:30:00Z")) || solsticeBannerVisible(new Date("2026-12-17T19:00:00Z"))) {
    throw new Error("The solstice banner should stay off outside December 18 through 23.");
  }
  const intro = solsticeIntro();
  if (!intro.includes("December 21, 2026") || !intro.includes("20:50 UTC") || !intro.includes("longest night") || !intro.includes("longest day")) {
    throw new Error("The solstice intro should state the date, 20:50 UTC, and both hemispheres.");
  }
  if (intro.includes("15:50")) throw new Error("The solstice intro should not use an unverified clock time.");
  if (SOLSTICE_DESCRIPTION.length > 180) throw new Error("The solstice description should stay short enough for a search result.");

  const empty = { exclude: [], longestNight: [], summer: [], lights: [] };
  if (Object.keys(parseSolsticeEditorConfig(empty)).length !== 4) throw new Error("An empty solstice file should keep the four lists.");
  for (const value of [
    { exclude: ["Not A Slug"], longestNight: [], summer: [], lights: [] },
    { exclude: [], longestNight: ["dup", "dup"], summer: [], lights: [] },
    { extra: true },
  ]) {
    let threw = false;
    try {
      parseSolsticeEditorConfig(value);
    } catch {
      threw = true;
    }
    if (!threw) throw new Error(`Solstice config should reject ${JSON.stringify(value)}`);
  }

  const london = solsticeFixture({
    slug: "london-zoo-frogs",
    country: "GB",
    city: "London",
    kidFriendly: true,
    featured: true,
    title: "London Zoo bred frogs for the first time",
  });
  const canna = solsticeFixture({
    slug: "canna-night-sky",
    country: "GB",
    city: "Canna",
    kidFriendly: true,
    title: "Young birds are learning the night sky over Canna",
    dek: "The night sky over Canna is dark enough for the chicks again.",
  });
  const texas = solsticeFixture({ slug: "austin-library", country: "US", state: "TX", title: "Austin opened a little library on a corner" });
  const alaska = solsticeFixture({
    slug: "palmer-chanukah",
    country: "US",
    state: "AK",
    title: "Hundreds gather in Palmer for Chanukah",
    dek: "The Chanukah gathering lit the December night in Palmer.",
  });
  const russia = solsticeFixture({ slug: "moscow-library", country: "RU", city: "Moscow", title: "A Moscow library stayed open for readers" });
  const indonesia = solsticeFixture({ slug: "bali-reef", country: "ID", title: "A Bali reef team planted new coral this year" });
  const nz = solsticeFixture({
    slug: "te-anau-sky",
    country: "NZ",
    kidFriendly: true,
    title: "Fiordland is now a dark sky park",
    dek: "The dark sky over Fiordland is protected for people and wildlife.",
  });
  const coats = solsticeFixture({
    slug: "ohio-coats",
    country: "US",
    state: "OH",
    tags: ["winter-clothes", "kids"],
    kidFriendly: true,
    title: "Volunteers hand out winter coats in Ohio",
  });
  const shooting = solsticeFixture({ slug: "canada-shooting", country: "CA", title: "A shooting was stopped by a neighbor nearby" });
  const nordic = ["NO", "SE", "FI", "DK", "IE"].map((country) =>
    solsticeFixture({
      slug: `plain-${country.toLowerCase()}`,
      country,
      title: `A library opened its doors in ${country} this week`,
    }),
  );

  if (!isScotland(canna) || isScotland(london)) throw new Error("Scotland should be detected from a UK story, and London should stay England.");
  if (solsticeLightTheme(nz) !== "sky") throw new Error("A dark-sky story should match the sky theme.");
  if (solsticeLightTheme(coats) !== "warmth") throw new Error("A winter-clothes story should match the warmth theme.");
  if (!solsticeBlockReason(shooting)) throw new Error("A shooting story should stay off the solstice page.");

  const mixed = buildSolstice([london, canna, texas, alaska, russia, indonesia, nz, coats, shooting, ...nordic], empty);
  const night = mixed.sections.find((section) => section.id === "longestNight");
  const summer = mixed.sections.find((section) => section.id === "summer");
  const lights = mixed.sections.find((section) => section.id === "lights");
  if (!night || !summer || !lights) throw new Error("The solstice page should have three sections.");
  const nightSlugs = night.picks.map((pick) => pick.story.slug);
  if (!nightSlugs.includes("canna-night-sky") || nightSlugs.includes("london-zoo-frogs")) {
    throw new Error(`The UK slot should prefer the Scotland story over a featured London story. Got ${nightSlugs.join(", ")}.`);
  }
  if (
    !nightSlugs.includes("palmer-chanukah") ||
    nightSlugs.includes("austin-library") ||
    nightSlugs.includes("moscow-library") ||
    nightSlugs.includes("canada-shooting")
  ) {
    throw new Error("Longest night should include Alaska and leave out Texas, Russia, and a shooting.");
  }
  if (!summer.picks.some((pick) => pick.story.slug === "te-anau-sky")) throw new Error("New Zealand should land in the summer section.");
  if (lights.picks.some((pick) => pick.story.slug === "te-anau-sky" || pick.story.slug === "palmer-chanukah")) {
    throw new Error("A story used in an earlier section should not repeat under lights.");
  }
  if (!lights.picks.some((pick) => pick.story.slug === "ohio-coats")) {
    throw new Error("A winter-clothes story from outside the geo lists should land in lights.");
  }
  if (mixed.stories.some((story) => story.country === "ID" || story.slug === "bali-reef")) {
    throw new Error("Indonesia should stay out of the summer section.");
  }

  const badPin = buildSolstice([london], { exclude: [], longestNight: ["missing"], summer: ["london-zoo-frogs"], lights: [] });
  if (!badPin.pinErrors.some((error) => error.includes("missing")) || !badPin.pinErrors.some((error) => error.includes("does not qualify"))) {
    throw new Error(`Pin errors should name a missing slug and a story in the wrong section. Got ${badPin.pinErrors.join(" | ")}`);
  }
  const blockedPin = buildSolstice([shooting], { exclude: [], longestNight: ["canada-shooting"], summer: [], lights: [] });
  if (!blockedPin.pinErrors.some((error) => error.includes("content filter"))) {
    throw new Error("A pin should not put a blocked story back.");
  }

  const live = getSolstice();
  if (live.sections.length !== 3) throw new Error("The live solstice page should have three sections.");
  const seen = new Set<string>();
  for (const section of live.sections) {
    if (section.picks.length > 12) throw new Error(`${section.title} has more than 12 stories.`);
    if (section.picks.length < 1) throw new Error(`${section.title} rendered with no archive stories.`);
    for (const pick of section.picks) {
      if (seen.has(pick.story.slug)) throw new Error(`${pick.story.slug} is repeated on the solstice page.`);
      seen.add(pick.story.slug);
      if (solsticeBlockReason(pick.story)) throw new Error(`${pick.story.slug} is on the page but matches the content filter.`);
      if (section.id === "longestNight" && pick.story.country === "RU") throw new Error("Russia should stay off the longest-night section.");
      if (section.id === "summer" && (pick.story.country === "ID" || pick.story.country === "US")) {
        throw new Error(`${pick.story.slug} should not be in the summer section.`);
      }
      if (section.id === "lights" && !solsticeLightTheme(pick.story)) throw new Error(`${pick.story.slug} is in lights without a light theme.`);
    }
  }
  if (live.countries.length !== new Set(live.stories.map((story) => story.country)).size) {
    throw new Error("The country count should match the countries on the picks.");
  }
  const gb = live.sections.find((section) => section.id === "longestNight")?.picks.find((pick) => pick.story.country === "GB");
  if (gb && !isScotland(gb.story)) throw new Error(`The UK story should prefer Scotland. Got ${gb.story.slug}.`);

  const schema = solsticeJsonLd(live);
  const node = schema["@graph"][0] as { "@type": string | string[]; mainEntity?: { "@type"?: string; numberOfItems?: number } };
  const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
  if (!types.includes("CollectionPage") || node.mainEntity?.["@type"] !== "ItemList") {
    throw new Error("Solstice schema should be a CollectionPage with an ItemList.");
  }
  if (node.mainEntity.numberOfItems !== live.stories.length) throw new Error("The solstice ItemList should count the stories on the page.");

  const report = formatSolsticeGapReport(live);
  if (!report.includes("Thin sections:")) throw new Error("The solstice gap report should say whether any section is thin.");
  for (const section of live.sections) {
    if (!report.includes(`${section.title}: ${section.picks.length}`)) throw new Error("The solstice gap report drifted from the page.");
    if (section.picks.length < SOLSTICE_SECTION_MIN && !report.includes(`${section.title}: ${section.picks.length} — fewer than ${SOLSTICE_SECTION_MIN}`)) {
      throw new Error(`${section.title} is under ${SOLSTICE_SECTION_MIN} and the gap report should say so.`);
    }
  }
  console.log(report);

  const urls = sitemap().map((entry) => entry.url);
  if (!urls.some((url) => url.endsWith(SOLSTICE_PATH))) throw new Error("The sitemap should include the solstice page.");
  if (urls.some((url) => url.endsWith("/solstice"))) throw new Error("The /solstice redirect should stay out of the sitemap.");
  const indexNow = fs.readFileSync(path.join(process.cwd(), "scripts/indexnow.ts"), "utf8");
  if (!indexNow.includes("SOLSTICE_PATH")) throw new Error("IndexNow should ping the solstice page.");
  const home = fs.readFileSync(path.join(process.cwd(), "app/(site)/page.tsx"), "utf8");
  if (!home.includes("SolsticeBanner")) throw new Error("The homepage should mount the solstice banner.");
  const world = fs.readFileSync(path.join(process.cwd(), "app/(site)/world/page.tsx"), "utf8");
  if (!world.includes('href="/solstice/2026"') || !world.includes("SolsticeBanner")) {
    throw new Error("The world page should link the solstice roundup and mount its callout.");
  }
  const redirect = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  if (!redirect.includes('source: "/solstice"') || !redirect.includes('destination: "/solstice/2026"')) {
    throw new Error("The /solstice redirect should point at /solstice/2026.");
  }
  const docs = fs.readFileSync(path.join(process.cwd(), "ADDING_STORIES.md"), "utf8");
  if (!docs.includes("## Winter solstice: Longest Night, Brightest Stories") || !docs.includes("data/solstice-2026.json") || !docs.includes("npm run solstice-gaps")) {
    throw new Error("ADDING_STORIES.md should document the solstice pins and the gap script.");
  }
  const page = fs.readFileSync(path.join(process.cwd(), "app/(site)/solstice/[year]/page.tsx"), "utf8");
  if (!page.includes("siteConfig.editor.name") || !page.includes("solsticeJsonLd") || !page.includes("Stories from")) {
    throw new Error("The solstice page should use the masthead byline, schema, and a country count.");
  }
  if (page.includes("Jane ") || page.includes("By John")) throw new Error("The solstice page should use the public masthead, not a personal name.");
  const banner = fs.readFileSync(path.join(process.cwd(), "components/solstice-banner.tsx"), "utf8");
  if (!banner.includes("activeHomepageBanner")) throw new Error("The solstice banner should use the single homepage banner.");
}

async function main() {
  assertImageVariants();
  assertListenText();
  assertVeteransDayHub();
  assertSchemaRejectsGarbage();
  assertFreshPhotos(stories);
  assertCountryRules();
  assertGoodNewsMap();
  assertWorldSpotlight();
  assertHubs();
  assertKidClassrooms();
  assertMorningAnnouncements();
  assertBriefing();
  assertLargePrint();
  assertTop5Card();
  assertBedtime();
  assertWeeks();
  assertGoodNewsIndex();
  assertClassroomPacks();
  assertQuizzes();
  assertOnThisDay();
  assertPrerenderCoversArchive(stories.filter((story) => !story.draft).length);
  assertEnrichmentMerge(stories);
  assertLoadedCountries(stories);
  assertSeedSources(stories);
  assertTipMail();
  assertOnlyMailbox();
  assertBrandLivesInOneFile();
  assertOutlets();
  assertFollowUps();
  assertFeeds();
  assertLlms();
  assertWire();
  assertPartnerKit();
  assertThanksBoard();
  assertTableTalk();
  assertWorkplaceAndLibraries();
  assertExplainers();
  assertGivingTuesday(stories);
  assertFirstRespondersDay();
  assertFirstBabies2027();
  assertWorldKindnessDay();
  assertAdvent();
  assertYearInReview();
  assertSolstice();
  assertClassroomCountdown();
  assertYearNumbers();
  assertKindnessChallenges();
  assertNewYear();
  assertStarterHelpers();
  assertKindnessAmbassadors();
  assertSpanishEditions();
  assertNewsBreak();
  assertGoodNewsCalendar();
  assertCaregiversAndPress();
  assertFamilyPuzzles();
  assertFaithAndGift();
  assertCoachesAndHabit();
  assertKudosAndStateDigest();
  assertTeenHub();
  assertBreakPack();
  await assertGoodNeighbor();
  const { assertReadersChoice } = await import("../lib/readers-choice-check");
  await assertReadersChoice();
  await checkSubscribeRedirects();
  const published = stories.filter((story) => !story.draft);
  const images = feedImageReport(published.map((story) => story.image));
  console.log(`Validated ${published.length} stories. Feed images: ${images.large} large JPEGs, ${images.fallback} WebP fallbacks.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});