import type { Metadata } from "next";
import { BedtimeStory } from "@/components/bedtime-story";
import { JsonLd } from "@/components/json-ld";
import {
  BEDTIME_DESCRIPTION,
  BEDTIME_PATH,
  bedtimeJsonLd,
  bedtimeMetadata,
  bedtimeNights,
  bedtimePageTitle,
  tonightBedtime,
} from "@/lib/bedtime";
import { getPublishedStories } from "@/lib/stories";
import { mountainDay } from "@/lib/weeks";

export const dynamic = "force-static";

export function generateMetadata(): Metadata {
  const today = mountainDay();
  const title = bedtimePageTitle(today, true);
  return bedtimeMetadata(BEDTIME_PATH, title, BEDTIME_DESCRIPTION, true);
}

export default function BedtimePage() {
  const today = mountainDay();
  const stories = getPublishedStories();
  const nights = bedtimeNights(stories, today);
  const night = tonightBedtime(stories, today);

  return (
    <>
      {night ? <JsonLd data={bedtimeJsonLd(night, BEDTIME_PATH)} /> : null}
      <BedtimeStory night={night} today={today} landing nights={nights} />
    </>
  );
}
