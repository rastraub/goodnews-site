import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";

/**
 * Eligible December 18 through December 23, 2026, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy, same as the other seasonal banners.
 */
export function SolsticeBanner() {
  if (activeHomepageBanner() !== "solstice") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href="/solstice/2026">
          <span className="label">December 21</span>
          <strong>Longest Night, Brightest Stories: a world roundup for the solstice.</strong>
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
