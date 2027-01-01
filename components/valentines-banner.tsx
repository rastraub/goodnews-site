import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";
import { VALENTINES_PATH } from "@/lib/valentines-2027";

/**
 * Eligible February 1 through February 15, 2027, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy.
 */
export function ValentinesBanner() {
  if (activeHomepageBanner() !== "valentines") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href={VALENTINES_PATH}>
          <span className="label">February 8–14</span>
          <strong>Love Thy Neighbor: good news from next door.</strong>
          <span className="go">
            Open the hub
            <svg className="ico" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  );
}
