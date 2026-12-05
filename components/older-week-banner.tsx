import Link from "next/link";
import { formatLongDate } from "@/lib/weeks";

const LABEL = {
  pack: "pack",
  roundup: "roundup",
} as const;

export function OlderWeekBanner({
  noun,
  start,
  href,
}: {
  noun: keyof typeof LABEL;
  start: string;
  href: string;
}) {
  const label = LABEL[noun];
  return (
    <p className="older-week-banner no-print">
      This is the {label} for the week of {formatLongDate(start)}. <Link href={href}>See this week&apos;s {label} →</Link>
    </p>
  );
}
