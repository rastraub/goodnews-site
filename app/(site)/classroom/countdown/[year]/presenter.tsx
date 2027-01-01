"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { StoryImage } from "@/components/story-image";

export type CountdownCard = {
  slug: string;
  rank: number;
  lane: string;
  title: string;
  place: string;
  readAloud: string;
  promptLabel: string;
  prompt: string;
  image: string;
  imageAlt: string;
  imageTreatment: "none" | "warm";
  imageCredit: string;
  imageCreditUrl: string;
  sourceName: string;
  sourceUrl: string;
  href: string;
};

export type PresenterModel = {
  year: number;
  title: string;
  byline: string;
  bylineHref: string;
  grade: string;
  timing: string;
  project: string;
  sources: string;
  schoolDays: string;
  preview?: string;
  printHref: string;
  bingoHref: string;
  breakHref: string;
  seconds: number;
  stories: CountdownCard[];
};

type Slide =
  | { kind: "index" }
  | { kind: "story"; card: CountdownCard }
  | { kind: "close" };

function slidesOf(model: PresenterModel): Slide[] {
  return [{ kind: "index" }, ...model.stories.map((card) => ({ kind: "story" as const, card })), { kind: "close" }];
}

function clock(seconds: number): string {
  const whole = Math.max(0, seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function CountdownPresenter({ model }: { model: PresenterModel }) {
  const slides = slidesOf(model);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const slide = slides[index] ?? slides[0];
  const storySlide = slide?.kind === "story";

  const move = useCallback(
    (delta: number) => {
      setIndex((current) => Math.min(slides.length - 1, Math.max(0, current + delta)));
      setLeft(null);
    },
    [slides.length],
  );

  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = window.setTimeout(() => setLeft((value) => (value === null ? null : value - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (event.key === " " && target?.closest("button, a")) return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown" || event.key === " ") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Home") {
        event.preventDefault();
        move(-slides.length);
      } else if (event.key === "End") {
        event.preventDefault();
        move(slides.length);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, slides.length]);

  function onStageClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest("a, button")) return;
    move(1);
  }

  const status =
    slide?.kind === "index" ? "Teacher notes" : slide?.kind === "close" ? "Class share" : `Number ${slide?.card.rank ?? ""}`;
  const timerLabel = left === null ? `${model.seconds}s` : clock(left);

  return (
    <div className="cd-present no-print">
      <p className="sr" aria-live="polite">
        {status}
        {storySlide && slide?.kind === "story" ? `. ${slide.card.title}` : ""}
      </p>
      <div className="cd-stage" onClick={onStageClick}>
        {slide?.kind === "index" ? (
          <section className="cd-notes" aria-label="Teacher notes">
            <p className="kicker">Classroom countdown · {model.year}</p>
            <h1>{model.title}</h1>
            <p className="byline">
              By <Link href={model.bylineHref}>{model.byline}</Link>
            </p>
            {model.preview ? <p className="cd-preview">{model.preview}</p> : null}
            <ul className="cd-note-list">
              <li>
                <strong>Grade band.</strong> {model.grade}
              </li>
              <li>
                <strong>Timing.</strong> {model.timing}
              </li>
              <li>
                <strong>How to project.</strong> {model.project}
              </li>
              <li>
                <strong>Sources.</strong> {model.sources}
              </li>
              <li>
                <strong>When.</strong> {model.schoolDays}
              </li>
            </ul>
            <p className="cd-start">Next starts at number 10.</p>
          </section>
        ) : null}
        {slide?.kind === "story" ? (
          <article className="cd-story" aria-label={`Number ${slide.card.rank}, ${slide.card.title}`}>
            <div className="cd-photo">
              <StoryImage src={slide.card.image} alt={slide.card.imageAlt} sizes="(max-width: 800px) 100vw, 46vw" priority={slide.card.rank >= 8} />
            </div>
            <div className="cd-copy">
              <p className="cd-rank" aria-hidden="true">
                {slide.card.rank}
              </p>
              <p className="kicker">
                {slide.card.lane}
                <span aria-hidden="true"> · </span>
                {slide.card.place}
              </p>
              <h2>
                <Link href={slide.card.href}>{slide.card.title}</Link>
              </h2>
              <p className="cd-read">{slide.card.readAloud}</p>
              <p className="cd-ask">
                <span>{slide.card.promptLabel}</span>
                {slide.card.prompt}
              </p>
              <p className="cd-credit">
                <a href={slide.card.imageCreditUrl} rel="noopener noreferrer">
                  {slide.card.imageCredit}
                </a>
                <span aria-hidden="true"> · </span>
                <a href={slide.card.sourceUrl} rel="noopener noreferrer">
                  {slide.card.sourceName}
                </a>
              </p>
            </div>
          </article>
        ) : null}
        {slide?.kind === "close" ? (
          <section className="cd-close" aria-label="Class share">
            <p className="kicker">Your turn</p>
            <h2>What&apos;s one good thing from YOUR year?</h2>
            <p>Turn to a partner. Each person names one good thing from their own year. Listen to the whole answer.</p>
            <p className="cd-close-links">
              <Link href={model.bingoHref}>Kindness Bingo</Link>
              <Link href={model.breakHref}>Holiday Break pack</Link>
            </p>
          </section>
        ) : null}
      </div>
      <div className="cd-bar">
        <button type="button" className="btn btn-outline" onClick={() => move(-1)} disabled={index === 0}>
          Back
        </button>
        <p className="cd-status">
          {index + 1} of {slides.length}
          <span aria-hidden="true"> · </span>
          {status}
        </p>
        <button
          type="button"
          className="btn btn-outline"
          aria-live="polite"
          onClick={() => setLeft((value) => (value === null || value <= 0 ? model.seconds : null))}
          disabled={!storySlide}
        >
          {left === null ? `Timer ${timerLabel}` : left <= 0 ? "Time" : timerLabel}
        </button>
        <Link className="btn btn-outline" href={model.printHref}>
          Handout
        </Link>
        <button type="button" className="btn btn-ink" onClick={() => move(1)} disabled={index >= slides.length - 1}>
          Next
        </button>
      </div>
    </div>
  );
}
