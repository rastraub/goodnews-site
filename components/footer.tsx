import Link from "next/link";
import { Logo } from "./logo";
import { PreferredSourceLink } from "./preferred-source-link";
import { CATEGORIES } from "@/lib/categories";
import { CAREGIVERS_PATH } from "@/lib/caregivers";
import { FIRST_BABIES_2027_PATH } from "@/lib/first-babies-2027";
import { FIRST_RESPONDERS_DAY_PATH } from "@/lib/first-responders-day";
import { SERVICE_HOURS_PATH, TEENS_INDEX_PATH } from "@/lib/teens";

import { KUDOS_PATH } from "@/lib/kudos";

import { PRESS_PATH } from "@/lib/press";
import { editionYear } from "@/lib/format";
import { ON_THIS_DAY_TODAY_PATH } from "@/lib/on-this-day";
import { latestQuiz } from "@/lib/quiz";
import { TABLE_TALK_PATH } from "@/lib/table-talk";
import { THANKS_PATH } from "@/lib/thanks";
import { VETERANS_DAY_PATH } from "@/lib/veterans-day";
import { WORLD_KINDNESS_PATH } from "@/lib/world-kindness-day";
import { newsBreakBanner, siteConfig, socialLinks } from "@/site.config";
import { AMBASSADORS_PATH } from "@/lib/ambassador-tip";
import { HOMESCHOOL_INDEX_PATH } from "@/lib/homeschool";
import { WORD_SEARCH_INDEX_PATH } from "@/lib/word-search";

import { BEDTIME_PATH } from "@/lib/bedtime";
import { BRIEFING_PATH } from "@/lib/briefing";
import { LARGE_PRINT_PATH } from "@/lib/large-print";
import { CALENDAR_PATH } from "@/lib/calendar-path";
import { BINGO_PATH, BREAK_INDEX_PATH } from "@/lib/break-pack";

import { STARTERS_INDEX_PATH } from "@/lib/starter-path";

import { COACHES_INDEX_PATH } from "@/lib/coaches-pack";

import { FAITH_INDEX_PATH } from "@/lib/faith";
import { GIFT_PATH } from "@/lib/gift";
import { GOOD_NEWS_MAP_PATH } from "@/lib/map-path";
import { yearInReviewPromo } from "@/lib/year-in-review";

export function Footer() {
  const year = editionYear();
  const socials = socialLinks();
  const quiz = latestQuiz();
  const yearInReview = yearInReviewPromo();
  return (
    <footer>
      <div className="wrap">
        <div className="fgrid">
          <div className="fbrand">
            <Logo />
            <p className="about">{siteConfig.description}</p>
            {socials.length ? (
              <div className="socials">
                {socials.map((social) => (
                  <a key={social.label} href={social.href} aria-label={social.label} target="_blank" rel="noopener noreferrer">
                    <span aria-hidden="true">{social.short}</span>
                  </a>
                ))}
              </div>
            ) : null}
            <PreferredSourceLink location="footer" />
          </div>
          <div>
            <p className="flabel">Read</p>
            <ul>
              <li><Link href="/">Today</Link></li>
              {yearInReview ? (
                <li>
                  <Link href={yearInReview.href}>{yearInReview.label}</Link>
                </li>
              ) : null}
              <li><Link href={newsBreakBanner.path}>A news break</Link></li>
              <li><Link href="/local">Local</Link></li>
              <li><Link href="/world">World</Link></li>
              <li><Link href="/week">This week</Link></li>
              <li><Link href="/follow-ups">Follow-ups</Link></li>
              <li><Link href="/good-news-index">Good News Index</Link></li>
              <li><Link href={GOOD_NEWS_MAP_PATH}>Good News Map</Link></li>
              <li><Link href={THANKS_PATH}>50 States of Thanks</Link></li>
              <li><Link href={TABLE_TALK_PATH}>Good News Table Talk</Link></li>
              <li><Link href="/web-stories">Web stories</Link></li>
              {quiz ? <li><Link href={quiz.path}>Good News Quiz</Link></li> : null}
              <li><Link href={ON_THIS_DAY_TODAY_PATH}>Good news on this day</Link></li>
              <li><Link href={CALENDAR_PATH}>Good News Calendar</Link></li>
              <li><Link href="/heroes">Hometown Heroes</Link></li>
              <li><Link href="/kids">For classrooms</Link></li>
              <li><Link href={BEDTIME_PATH}>Tonight&apos;s Good News</Link></li>
              <li><Link href={TEENS_INDEX_PATH}>Good News for Teens</Link></li>

              <li><Link href={CAREGIVERS_PATH}>For caregivers</Link></li>
              <li><Link href="/classroom">Good News Friday</Link></li>
              <li><Link href={COACHES_INDEX_PATH}>For coaches</Link></li>

              <li><Link href={FAITH_INDEX_PATH}>Faith community bulletins</Link></li>

              <li><Link href={HOMESCHOOL_INDEX_PATH}>Homeschool</Link></li>
              <li><Link href={WORD_SEARCH_INDEX_PATH}>Word search</Link></li>
              <li><Link href="/kindness-challenge">Kindness Challenge</Link></li>
              <li><Link href={BREAK_INDEX_PATH}>Holiday break pack</Link></li>
              <li><Link href={BINGO_PATH}>Kindness Bingo</Link></li>

              <li><Link href={STARTERS_INDEX_PATH}>Good News Starters</Link></li>

              <li><Link href={KUDOS_PATH}>Good News Kudos</Link></li>
              <li><Link href={AMBASSADORS_PATH}>Kindness Ambassadors</Link></li>
              <li><Link href={WORLD_KINDNESS_PATH}>World Kindness Day</Link></li>
              <li><Link href="/morning-announcements">Morning announcements</Link></li>
              <li><Link href={BRIEFING_PATH}>Daily briefing</Link></li>
              <li><Link href={LARGE_PRINT_PATH}>Large print</Link></li>
              <li><Link href={VETERANS_DAY_PATH}>Veterans Day</Link></li>
              <li><Link href={FIRST_RESPONDERS_DAY_PATH}>First Responders Day</Link></li>
              <li><Link href={FIRST_BABIES_2027_PATH}>First Babies of 2027</Link></li>
              <li><Link href="/topics">Topics</Link></li>
              <li><Link href="/explainers">Explainers</Link></li>
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link href={`/category/${category.slug}`}>{category.label}</Link>
                </li>
              ))}
              <li><Link href="/rss.xml">RSS</Link></li>
              <li><Link href="/feeds">All feeds</Link></li>
              <li><Link href="/atom.xml">Atom</Link></li>
            </ul>
          </div>
          <div>
            <p className="flabel">Our promise</p>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href={PRESS_PATH}>Press</Link></li>
              <li><Link href="/about#how-we-verify">How we verify</Link></li>
              <li><Link href="/editorial-standards">Editorial standards</Link></li>
              <li><Link href="/sources">Newsrooms we credit</Link></li>
              <li><Link href="/about#no-politics">Our no-politics rule</Link></li>
              <li><Link href="/corrections">Corrections</Link></li>
            </ul>
          </div>
          <div>
            <p className="flabel">Join in</p>
            <ul>
              <li><Link href="/good-neighbor">Good Neighbor vote</Link></li>
              <li><Link href="/subscribe">Daily Top 5 email</Link></li>
              <li><Link href={GIFT_PATH}>Gift the good news</Link></li>
              <li><Link href="/kids#teachers">Teacher email</Link></li>
              <li><Link href="/giving-tuesday">Giving Tuesday</Link></li>
              <li><Link href={SERVICE_HOURS_PATH}>Service hours reflection</Link></li>
              <li><Link href="/submit">Submit a story</Link></li>
              <li><Link href="/submit">Have an update on a story we covered?</Link></li>
              <li><Link href="/membership">Membership</Link></li>
              <li><Link href="/partner">Partner with us</Link></li>
              <li><Link href="/featured">Featured on {siteConfig.name}</Link></li>
              <li><Link href="/workplace">Workplace digest</Link></li>
              <li><Link href="/libraries">Library shelf</Link></li>
              <li><Link href="/wire">Good News Wire</Link></li>
            </ul>
          </div>
        </div>
        <div className="fbottom">
          <span>© {year} {siteConfig.name} · {siteConfig.domain}</span>
          <span>
            <Link href="/es">En español</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href={PRESS_PATH}>Press</Link> · <Link href="/contact">Contact</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
