import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { countdownCurrentPath } from "@/lib/classroom-countdown";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function ClassroomCountdownRedirect() {
  redirect(countdownCurrentPath());
}
