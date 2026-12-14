import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";
import { LUNAR_NEW_YEAR_PATH } from "@/lib/lunar-new-year";

/**
 * Eligible January 30 through February 8, 2027, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy, same as the other seasonal banners.
 */
export function LunarNewYearBanner() {
  if (activeHomepageBanner() !== "lunar-new-year") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href={LUNAR_NEW_YEAR_PATH}>
          <span className="label">February 6</span>
          <strong>Year of the Goat: good news from across Asia and beyond.</strong>
          <span className="go">
            Read the stories
            <svg className="ico" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  );
}
