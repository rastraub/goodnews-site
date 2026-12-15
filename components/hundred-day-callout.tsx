import Link from "next/link";
import { HUNDRED_GOOD_THINGS_PATH, hundredDayCalloutVisible } from "@/lib/hundred-good-things";
import { mountainDay } from "@/lib/weeks";

/**
 * Kids and classroom hubs, January 11 through February 19, America/Denver.
 * A static build picks the day up on the next deploy.
 */
export function HundredDayCallout() {
  if (!hundredDayCalloutVisible(mountainDay())) return null;
  return (
    <aside className="classroom-box hundred-callout no-print">
      <p className="kicker">100th day of school</p>
      <h2>100 good things</h2>
      <p>
        The 100th day of school usually falls between late January and mid-February. This list is 100 real classroom stories from the archive, ten a day, with pages to print.
      </p>
      <p className="link-pills">
        <Link href={HUNDRED_GOOD_THINGS_PATH}>Open 100 good things</Link>
      </p>
    </aside>
  );
}
