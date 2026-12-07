import { redirectToLatest } from "@/lib/llms";
import { weeksToPrerender } from "@/lib/weeks";

export const dynamic = "force-static";

export function GET() {
  return redirectToLatest(weeksToPrerender().at(-1)?.path, "/week");
}
