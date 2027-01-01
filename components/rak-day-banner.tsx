import Link from "next/link";
import { activeHomepageBanner } from "@/lib/homepage-banner";
import { currentRakPath, currentRakYear, rakDayDateLabel, rakDayInSeason, rakEdition } from "@/lib/rak-day";

/**
 * Eligible February 8 through February 21, 2027, America/Denver.
 * The homepage shows one seasonal banner. A static build picks the day up
 * on the next deploy. The hub page itself stays up outside the window.
 */
export function RakDayBanner() {
  if (activeHomepageBanner() !== "rak-day") return null;
  return (
    <section className="season-banner">
      <div className="wrap">
        <Link href={currentRakPath()}>
          <span className="label">Random Acts of Kindness Day</span>
          <strong>50 states of everyday kindness, plus a free 7-day challenge to print.</strong>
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
export function RakDayKidsCallout() {
  if (!rakDayInSeason()) return null;
  const edition = rakEdition(currentRakYear());
  return (
    <aside className="classroom-box">
      <p className="kicker">{edition ? rakDayDateLabel(edition.date) : "Random Acts of Kindness Day"}</p>
      <h2>Random Acts of Kindness Day</h2>
      <p>
        Read kid-friendly stories of everyday kindness, then print a one-page 7-day checklist a family or a class can fill in on paper.
      </p>
      <p className="link-pills">
        <Link href={currentRakPath()}>Open the hub</Link>
      </p>
    </aside>
  );
}
