import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";
import { currentMlkPath, currentMlkYear, mlkDayDateLabel, mlkDayInSeason, mlkEdition } from "@/lib/mlk-day";

/**
 * Eligible January 4 through January 18, 2027, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy. The hub page itself stays up outside the window.
 */
export function MlkDayBanner() {
  if (activeHomepageBanner() !== "mlk-day") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href={currentMlkPath()}>
          <span className="label">MLK Day of Service</span>
          <strong>A day on, not a day off. Verified stories of neighbors who showed up, plus a one-page plan.</strong>
          <span className="go">
            Read the hub
            <svg className="ico" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  );
}

/** A kids-page card for the same Denver dates. It does not use the homepage slot. */
export function MlkDayKidsCallout() {
  if (!mlkDayInSeason()) return null;
  const edition = mlkEdition(currentMlkYear());
  return (
    <aside className="classroom-box">
      <p className="kicker">{edition ? mlkDayDateLabel(edition.date) : "MLK Day of Service"}</p>
      <h2>MLK Day of Service</h2>
      <p>
        A day on, not a day off. Read kid-friendly service stories, then print a one-page plan a family or a class can fill in on paper.
      </p>
      <p className="link-pills">
        <Link href={currentMlkPath()}>Open the hub</Link>
      </p>
    </aside>
  );
}
