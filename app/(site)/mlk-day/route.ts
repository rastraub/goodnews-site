import { redirectToLatest } from "@/lib/llms";
import { currentMlkPath, mlkDayPath, MLK_EDITIONS } from "@/lib/mlk-day";

export const dynamic = "force-static";

export function GET() {
  const fallback = mlkDayPath(MLK_EDITIONS[MLK_EDITIONS.length - 1].year);
  return redirectToLatest(currentMlkPath(), fallback);
}
