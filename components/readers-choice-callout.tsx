import Link from "next/link";
import { READERS_CHOICE_CLOSED, READERS_CHOICE_YEAR, readersChoicePhaseOn } from "@/lib/readers-choice";

export function ReadersChoiceCallout({ year, previewDay }: { year: number; previewDay?: string }) {
  if (year !== READERS_CHOICE_YEAR) return null;
  const phase = readersChoicePhaseOn(new Date(), previewDay);
  if (phase === "hidden") return null;
  const text =
    phase === "open"
      ? "Readers' Choice is open. Vote for the Good News Story of 2026."
      : phase === "closed"
        ? READERS_CHOICE_CLOSED
        : "The Readers' Choice winner is in.";
  const label = phase === "results" ? "See the winner" : phase === "open" ? "Open the ballot" : "See the ballot";
  return (
    <p className="lede" style={{ marginTop: 16 }}>
      {text}{" "}
      <Link href="/readers-choice/2026" style={{ color: "var(--blue-d)", fontWeight: 700, whiteSpace: "nowrap" }}>
        {label}
      </Link>
    </p>
  );
}
