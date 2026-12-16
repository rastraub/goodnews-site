import Link from "next/link";
import { readersChoicePhaseOn } from "@/lib/readers-choice";

/**
 * One line under the Story of the Day, only while voting is open.
 * It sits below the hero so the image and headline stay where they are.
 * The homepage is static, so this follows the build clock, the same way
 * the other homepage banners do. The ballot page itself follows the request.
 */
export function ReadersChoiceStrip() {
  if (readersChoicePhaseOn() !== "open") return null;
  return (
    <div className="wrap">
      <p className="home-pack-link">
        <Link href="/readers-choice/2026">Readers&apos; Choice is open.</Link> Vote for the Good News Story of 2026 through December 29.
      </p>
    </div>
  );
}
