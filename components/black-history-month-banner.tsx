import Link from "next/link";
import { BLACK_HISTORY_MONTH_PATH, blackHistoryMonthCalloutOn, blackHistoryMonthStarted } from "@/lib/black-history-month";
import { mountainDay } from "@/lib/weeks";

/**
 * Homepage callout for January 25 through February 28, 2027, America/Denver.
 * It sits beside any other seasonal banner and does not take that slot.
 * A static build picks the day up on the next deploy.
 */
export function BlackHistoryMonthBanner() {
  const day = mountainDay();
  if (!blackHistoryMonthCalloutOn(day)) return null;
  const during = blackHistoryMonthStarted(day);
  return (
    <aside className="season-banner" aria-label="Black History Month 2027">
      <div className="wrap">
        <p>
          <Link href={BLACK_HISTORY_MONTH_PATH}>{during ? "Building Up Communities" : "Black History Month 2027"}</Link>
          {during
            ? ". Good news from the archive, February 1 through February 28."
            : " starts February 1. Stories from the archive about communities building together."}
        </p>
      </div>
    </aside>
  );
}
