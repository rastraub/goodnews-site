import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";

/**
 * Eligible December 30, 2026 through January 2, 2027, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy, same as the other seasonal banners.
 */
export function NewYearBanner() {
  if (activeHomepageBanner() !== "new-year") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href="/new-year/2027">
          <span className="label">New Year</span>
          <strong>Midnight Around the World: the first good news of 2027.</strong>
          <span className="go">
            Follow midnight
            <svg className="ico" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  );
}
