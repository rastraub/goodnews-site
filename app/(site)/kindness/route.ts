import { redirectToLatest } from "@/lib/llms";
import { currentRakPath, rakDayPath, RAK_EDITIONS } from "@/lib/rak-day";

export const dynamic = "force-static";

export function GET() {
  const fallback = rakDayPath(RAK_EDITIONS[RAK_EDITIONS.length - 1].year);
  return redirectToLatest(currentRakPath(), fallback);
}
