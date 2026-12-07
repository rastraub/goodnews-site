import { CLASSROOM_INDEX_PATH, packsToPrerender } from "@/lib/classroom-pack";
import { redirectToLatest } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return redirectToLatest(packsToPrerender().at(-1)?.path, CLASSROOM_INDEX_PATH);
}
