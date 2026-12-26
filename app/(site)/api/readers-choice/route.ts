import { getReadersChoiceFinalists, readersChoiceFileCounts } from "@/lib/readers-choice-data";
import { castUpstashVote, readUpstashCounts } from "@/lib/good-neighbor-upstash";
import { castFileVote, publicCounts, requestIpHash, voteMode } from "@/lib/good-neighbor-store";
import { rankReadersChoice, READERS_CHOICE_BALLOT_KEY, readersChoicePhaseOn } from "@/lib/readers-choice";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwarded || request.headers.get("host") || new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: NO_STORE });
}

function publicError(status: number, error: string): string {
  if (status === 403) return "Voting is closed.";
  if (error.includes("not on")) return "That story is not on this ballot.";
  return error;
}

/**
 * Counts stay off this response. While voting is open, the ranking is empty
 * so a client cannot tally a pile-on. Results name the winner and at most
 * two runners-up, still without the numbers.
 */
export async function GET(request: Request) {
  const ipHash = requestIpHash(request);
  if (!rateLimit(`readers-choice-read:${ipHash}`, 30)) {
    return json({ ok: false, error: "Too many tries. Wait a minute and try again." }, 429);
  }
  const requested = new URL(request.url).searchParams.get("asOf") ?? undefined;
  const now = new Date();
  const phase = readersChoicePhaseOn(now, requested);
  if (phase === "hidden") return json({ ok: false, error: "This vote is not open yet." }, 404);
  const { finalists, editorWinner } = getReadersChoiceFinalists();
  const slugs = finalists.map((item) => item.slug);
  const mode = voteMode();
  const counts =
    phase === "results"
      ? mode === "upstash"
        ? publicCounts(await readUpstashCounts(READERS_CHOICE_BALLOT_KEY), slugs)
        : readersChoiceFileCounts(finalists)
      : {};
  const ranked = rankReadersChoice(finalists, counts, { phase, editorWinner });
  return json({
    ok: true,
    enabled: mode !== "off",
    phase,
    open: phase === "open",
    winner: ranked.winner ?? null,
    ranking: ranked.ranking,
  });
}

export async function POST(request: Request) {
  const ipHash = requestIpHash(request);
  if (!rateLimit(`readers-choice:${ipHash}`, 8)) {
    return json({ ok: false, error: "Too many tries. Wait a minute and try again." }, 429);
  }
  if (!originAllowed(request)) return json({ ok: false, error: "Vote from the ballot page." }, 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ ok: false, error: "Vote from the ballot page." }, 400);
  const data = body as { slug?: unknown; voterId?: unknown; company?: unknown; previewDay?: unknown };
  if (typeof data.company === "string" && data.company.trim()) {
    return json({ ok: true, ignored: true });
  }
  const requested = typeof data.previewDay === "string" ? data.previewDay : undefined;
  const phase = readersChoicePhaseOn(new Date(), requested);
  if (phase === "hidden") return json({ ok: false, error: "This vote is not open yet." }, 404);
  if (phase !== "open") return json({ ok: false, error: "Voting is closed." }, 403);
  const slug = typeof data.slug === "string" ? data.slug : "";
  const voterId = typeof data.voterId === "string" ? data.voterId : "";
  const { finalists } = getReadersChoiceFinalists();
  const nomineeSlugs = finalists.map((item) => item.slug);
  if (!nomineeSlugs.includes(slug)) return json({ ok: false, error: "That story is not on this ballot." }, 400);
  const mode = voteMode();
  if (mode === "off") {
    return json({ ok: false, mode: "cheer", error: "Votes are not being stored." }, 503);
  }
  const result =
    mode === "file"
      ? await castFileVote({ month: READERS_CHOICE_BALLOT_KEY, slug, voterId, nomineeSlugs, open: true })
      : await castUpstashVote({ month: READERS_CHOICE_BALLOT_KEY, slug, voterId, nomineeSlugs, open: true });
  if (result.ok && !result.duplicate) console.log(`[readers-choice] ${READERS_CHOICE_BALLOT_KEY} ${result.choice}`);
  if (!result.ok) return json({ ok: false, error: publicError(result.status, result.error), mode: result.mode }, result.status);
  return json({ ok: true, duplicate: result.duplicate, choice: result.choice });
}
