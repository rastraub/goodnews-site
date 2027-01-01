import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BedtimeStory } from "@/components/bedtime-story";
import { JsonLd } from "@/components/json-ld";
import {
  bedtimeJsonLd,
  bedtimeMetadata,
  bedtimeNight,
  bedtimeNights,
  bedtimePageTitle,
  bedtimePages,
  clipBedtimeText,
  isBedtimeIndexable,
} from "@/lib/bedtime";
import { getPublishedStories } from "@/lib/stories";
import { mountainDay, parseIsoDate } from "@/lib/weeks";

export const dynamic = "force-static";
export const dynamicParams = false;

type Props = { params: Promise<{ date: string }> };

export function generateStaticParams() {
  return bedtimePages().map((night) => ({ date: night.date }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  if (!parseIsoDate(date)) return {};
  const today = mountainDay();
  const night = bedtimeNight(date, getPublishedStories(), today);
  if (!night) return {};
  return bedtimeMetadata(night.path, bedtimePageTitle(date), clipBedtimeText(night.readAloud), isBedtimeIndexable(date, today));
}

export default async function BedtimeDatePage({ params }: Props) {
  const { date } = await params;
  if (!parseIsoDate(date)) notFound();
  const today = mountainDay();
  const stories = getPublishedStories();
  const night = bedtimeNight(date, stories, today);
  if (!night || night.date > today) notFound();
  const nights = bedtimeNights(stories, today);

  return (
    <>
      <JsonLd data={bedtimeJsonLd(night, night.path)} />
      <BedtimeStory night={night} today={today} landing={false} nights={nights} />
    </>
  );
}
