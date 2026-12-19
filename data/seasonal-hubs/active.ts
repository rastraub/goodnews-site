import { calendarDay } from "@/lib/news-break-banner";
import { getSeasonalHubs } from "./load";
import type { SeasonalHub } from "./types";

/** True when `now` falls on an inclusive day of the hub's callout window. */
export function calloutActive(hub: SeasonalHub, now = new Date()): boolean {
  const callout = hub.callout;
  if (!callout) return false;
  const day = calendarDay(callout.timeZone ?? "America/Denver", now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  if (callout.recurring || callout.start.length === 5) {
    const monthDay = day.slice(5);
    return monthDay >= callout.start.slice(-5) && monthDay <= callout.end.slice(-5);
  }
  return day >= callout.start && day <= callout.end;
}

export function calloutDay(hub: SeasonalHub, now = new Date()): string {
  return calendarDay(hub.callout?.timeZone ?? "America/Denver", now);
}

/** Priority used when two callouts overlap. A month-day boost wins on that day. */
export function effectivePriority(hub: SeasonalHub, now = new Date()): number {
  const callout = hub.callout;
  if (!callout) return 0;
  const monthDay = calloutDay(hub, now).slice(5);
  if (callout.priorityOnMonthDay && callout.priorityOnMonthDay.monthDay === monthDay) {
    return callout.priorityOnMonthDay.priority;
  }
  return callout.priority;
}

function dayNumber(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(year, (month ?? 1) - 1, day ?? 1) / 86_400_000);
}

/** Event date used for the nearest-date tie break. Recurring hubs roll to the closest year. */
export function nearestEventDate(hub: SeasonalHub, today: string): string {
  const event = hub.eventDate;
  if (!(hub.callout?.recurring && /^\d{4}-\d{2}-\d{2}$/.test(event))) return event;
  const monthDay = event.slice(5);
  const year = Number(today.slice(0, 4));
  const candidates = [`${year - 1}-${monthDay}`, `${year}-${monthDay}`, `${year + 1}-${monthDay}`];
  return candidates.sort((a, b) => Math.abs(dayNumber(a) - dayNumber(today)) - Math.abs(dayNumber(b) - dayNumber(today)))[0] ?? event;
}

export function rankCallouts(hubs: readonly SeasonalHub[], now = new Date()): SeasonalHub[] {
  const today = calendarDay("America/Denver", now);
  return hubs.slice().sort((a, b) => {
    const priority = effectivePriority(b, now) - effectivePriority(a, now);
    if (priority !== 0) return priority;
    const distance =
      Math.abs(dayNumber(nearestEventDate(a, today)) - dayNumber(today)) -
      Math.abs(dayNumber(nearestEventDate(b, today)) - dayNumber(today));
    if (distance !== 0) return distance;
    return a.slug.localeCompare(b.slug);
  });
}

export function requireSeasonalHub(slug: string): SeasonalHub {
  const hub = getSeasonalHubs().find((item) => item.slug === slug);
  if (!hub) throw new Error(`Seasonal hub ${slug} is not in the registry.`);
  return hub;
}
