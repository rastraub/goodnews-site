"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { StoryImage } from "@/components/story-image";
import { VerifiedBadge } from "@/components/verified-badge";

export type ReadersChoiceCard = {
  slug: string;
  title: string;
  summary: string;
  place: string;
  image: string;
  imageAlt: string;
  imageTreatment: "none" | "warm";
  sourceName: string;
};

type Phase = "open" | "closed" | "results";

type ShareLinks = {
  copy: string;
  x: string;
  facebook: string;
  whatsapp: string;
};

type Props = {
  year: number;
  phase: Phase;
  votesEnabled: boolean;
  previewDay: string;
  finalists: ReadersChoiceCard[];
  initialRanking: string[];
  thanks: string;
  chosenBy: string;
  links: ShareLinks;
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readLocal(key: string) {
  return window.localStorage.getItem(key);
}

function FinalistCard({
  item,
  winner,
  kicker,
  action,
}: {
  item: ReadersChoiceCard;
  winner?: boolean;
  kicker?: string;
  action?: ReactNode;
}) {
  return (
    <li className={winner ? "gn-card is-winner" : "gn-card"}>
      <Link href={`/story/${item.slug}`} className="gn-photo">
        <StoryImage src={item.image} alt={item.imageAlt} sizes="(max-width: 700px) 100vw, 220px" treatment={item.imageTreatment} />
      </Link>
      <div>
        <p className="kicker">
          {kicker ? (
            <>
              {kicker}
              <span className="dot" />
            </>
          ) : null}
          <span className="place">{item.place}</span>
        </p>
        <h3>
          <Link href={`/story/${item.slug}`}>{item.title}</Link>
        </h3>
        <p>{item.summary}</p>
        <VerifiedBadge source={item.sourceName} />
        <div className="gn-actions">
          {action}
          <Link href={`/story/${item.slug}`}>Read the story</Link>
        </div>
      </div>
    </li>
  );
}

export function ReadersChoiceBallot({
  year,
  phase,
  votesEnabled,
  previewDay,
  finalists,
  initialRanking,
  thanks,
  chosenBy,
  links,
}: Props) {
  const choiceKey = `rc-choice:${year}`;
  const modeKey = `rc-mode:${year}`;
  const voterKey = "rc-voter";
  const choice = useSyncExternalStore(subscribe, () => readLocal(choiceKey), () => null);
  const mode = useSyncExternalStore(subscribe, () => readLocal(modeKey), () => null);
  const [ranking, setRanking] = useState(initialRanking);
  const [ready, setReady] = useState(phase !== "results" || !votesEnabled);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (phase !== "results" || !votesEnabled) return;
    let cancel = false;
    const query = previewDay ? `?asOf=${encodeURIComponent(previewDay)}` : "";
    fetch(`/api/readers-choice${query}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { ranking?: string[] } | null) => {
        if (cancel || !data?.ranking) return;
        setRanking(data.ranking);
        setReady(true);
      })
      .catch(() => {
        if (!cancel) setReady(true);
      });
    return () => {
      cancel = true;
    };
  }, [phase, previewDay, votesEnabled]);

  function remember(slug: string, nextMode: "vote" | "local") {
    window.localStorage.setItem(choiceKey, slug);
    window.localStorage.setItem(modeKey, nextMode);
    emit();
  }

  function voterId(): string {
    const existing = window.localStorage.getItem(voterKey);
    if (existing && /^[0-9a-f-]{36}$/i.test(existing)) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem(voterKey, id);
    return id;
  }

  async function choose(slug: string) {
    if (phase !== "open" || choice || busy) return;
    setMessage("");
    if (!votesEnabled) {
      remember(slug, "local");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/readers-choice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, voterId: voterId(), company, previewDay: previewDay || undefined }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        mode?: string;
        choice?: string;
        error?: string;
        ignored?: boolean;
      };
      if (data.ignored) return;
      if (response.status === 503 || data.mode === "cheer") {
        remember(slug, "local");
        return;
      }
      if (!response.ok || !data.ok) {
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }
      remember(data.choice || slug, "vote");
    } catch {
      remember(slug, "local");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(links.copy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const bySlug = new Map(finalists.map((item) => [item.slug, item]));
  const winner = phase === "results" ? bySlug.get(ranking[0] ?? "") : undefined;
  const runners =
    phase === "results"
      ? ranking.slice(1).flatMap((slug) => {
          const card = bySlug.get(slug);
          return card ? [card] : [];
        })
      : [];
  const ranked = new Set(phase === "results" ? ranking : []);
  const rest = winner ? finalists.filter((item) => !ranked.has(item.slug)) : finalists;

  function voteButton(item: ReadersChoiceCard) {
    if (phase !== "open") return null;
    const mine = choice === item.slug;
    return (
      <button
        type="button"
        className={mine ? "btn btn-gold" : "btn btn-ink"}
        aria-pressed={mine}
        disabled={busy || Boolean(choice && !mine)}
        onClick={() => choose(item.slug)}
      >
        {mine ? "Your vote" : busy ? "Voting…" : "Vote"}
      </button>
    );
  }

  return (
    <>
      {choice ? (
        <div className="gn-share" role="status">
          <p className="kicker">{mode === "local" ? "Saved in this browser" : "Your vote"}</p>
          <h2>{thanks}</h2>
          <div className="gn-share-actions">
            <div className="share">
              <button type="button" onClick={copyLink}>
                {copied ? "Copied" : "Copy link"}
              </button>
              <a href={links.x} target="_blank" rel="noopener noreferrer">
                X
              </a>
              <a href={links.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
              <a href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          </div>
          <p className="gn-fine">
            {mode === "local"
              ? "This vote stays in this browser. We don't store a name."
              : "One vote per browser. Totals stay hidden until the winner is announced. Who voted is not published."}
          </p>
        </div>
      ) : null}
      {message ? (
        <p className="error" role="alert">
          {message}
        </p>
      ) : null}
      {phase === "results" && votesEnabled && !ready && !winner ? <p className="lede">Checking the votes.</p> : null}
      {phase === "results" && ready && !winner ? (
        <p className="lede">No winner is recorded yet. The finalists stay up.</p>
      ) : null}
      {winner ? (
        <>
          <p className="kicker">{chosenBy}</p>
          <ol className="gn-list">
            <FinalistCard item={winner} winner kicker="Winner" />
          </ol>
        </>
      ) : null}
      {runners.length ? (
        <>
          <h2 className="side-title">Runners-up</h2>
          <ol className="gn-list">
            {runners.map((item) => (
              <FinalistCard key={item.slug} item={item} kicker="Runner-up" />
            ))}
          </ol>
        </>
      ) : null}
      {winner && rest.length ? <h2 className="side-title">The other finalists</h2> : null}
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
        </label>
      </div>
      <ol className="gn-list">
        {(winner ? rest : finalists).map((item) => (
          <FinalistCard key={item.slug} item={item} action={voteButton(item)} />
        ))}
      </ol>
    </>
  );
}
