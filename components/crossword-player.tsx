"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CrosswordEntry, CrosswordLevel, CrosswordPuzzle } from "@/lib/crossword";

type Props = {
  path: string;
  kid: CrosswordPuzzle;
  adult: CrosswordPuzzle;
};

function readLevel(): CrosswordLevel {
  return new URLSearchParams(window.location.search).get("level") === "adult" ? "adult" : "kid";
}

function subscribeLevel(onStoreChange: () => void) {
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener("xw-level", onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener("xw-level", onStoreChange);
  };
}

function useLevelParam(): CrosswordLevel {
  return useSyncExternalStore(subscribeLevel, readLevel, () => "kid");
}

function setLevelParam(path: string, level: CrosswordLevel) {
  const url = new URL(path, window.location.origin);
  url.searchParams.set("level", level);
  window.history.replaceState({}, "", `${url.pathname}${url.search}`);
  window.dispatchEvent(new Event("xw-level"));
}

function keyOf(row: number, col: number): string {
  return `${row},${col}`;
}

function entryCells(entry: CrosswordEntry): { row: number; col: number }[] {
  return Array.from({ length: entry.answer.length }, (_, index) => ({
    row: entry.direction === "down" ? entry.row + index : entry.row,
    col: entry.direction === "across" ? entry.col + index : entry.col,
  }));
}

function nextCell(
  puzzle: CrosswordPuzzle,
  row: number,
  col: number,
  dir: "across" | "down",
  step: number,
): { row: number; col: number } | undefined {
  let r = row;
  let c = col;
  for (let i = 0; i < puzzle.size; i += 1) {
    r += dir === "down" ? step : 0;
    c += dir === "across" ? step : 0;
    if (r < 0 || c < 0 || r >= puzzle.size || c >= puzzle.size) return undefined;
    if (!puzzle.grid[r]?.[c]?.black) return { row: r, col: c };
  }
  return undefined;
}

export function CrosswordPlayer({ path, kid, adult }: Props) {
  const level = useLevelParam();
  return <CrosswordBoard key={`${level}-${(level === "adult" ? adult : kid).week}`} path={path} kid={kid} adult={adult} level={level} />;
}

function CrosswordBoard({ path, kid, adult, level }: Props & { level: CrosswordLevel }) {
  const puzzle = level === "adult" ? adult : kid;
  const [letters, setLetters] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, "right" | "wrong">>({});
  const [active, setActive] = useState<{ row: number; col: number } | null>(null);
  const [dir, setDir] = useState<"across" | "down">("across");
  const [status, setStatus] = useState("");
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const focused = useRef<string | null>(null);

  useEffect(() => {
    document.body.classList.toggle("xw-print-adult", level === "adult");
    return () => document.body.classList.remove("xw-print-adult");
  }, [level]);

  const activeEntries = useMemo(() => {
    if (!active) return [];
    return puzzle.entries.filter((entry) =>
      entryCells(entry).some((cell) => cell.row === active.row && cell.col === active.col),
    );
  }, [active, puzzle.entries]);

  function focusCell(row: number, col: number) {
    setActive({ row, col });
    inputs.current[keyOf(row, col)]?.focus();
  }

  function writeLetter(row: number, col: number, value: string) {
    const letter = value.replace(/[^A-Za-z]/g, "").slice(-1).toUpperCase();
    const key = keyOf(row, col);
    setLetters((current) => ({ ...current, [key]: letter }));
    setChecked((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (letter) {
      const next = nextCell(puzzle, row, col, dir, 1);
      if (next) focusCell(next.row, next.col);
    }
  }

  function checkPuzzle() {
    const next: Record<string, "right" | "wrong"> = {};
    let filled = 0;
    let right = 0;
    for (let row = 0; row < puzzle.size; row += 1) {
      for (let col = 0; col < puzzle.size; col += 1) {
        const cell = puzzle.grid[row]?.[col];
        if (!cell || cell.black) continue;
        const guess = letters[keyOf(row, col)] ?? "";
        if (!guess) continue;
        filled += 1;
        if (guess === cell.letter) {
          next[keyOf(row, col)] = "right";
          right += 1;
        } else {
          next[keyOf(row, col)] = "wrong";
        }
      }
    }
    setChecked(next);
    setStatus(filled ? `${right} of ${filled} filled letters match.` : "Fill a few letters, then check.");
  }

  function revealPuzzle() {
    const next: Record<string, string> = {};
    for (let row = 0; row < puzzle.size; row += 1) {
      for (let col = 0; col < puzzle.size; col += 1) {
        const cell = puzzle.grid[row]?.[col];
        if (cell && !cell.black) next[keyOf(row, col)] = cell.letter;
      }
    }
    setLetters(next);
    setChecked({});
    setStatus("The grid is filled in.");
  }

  function revealWord() {
    const entry = activeEntries.find((item) => item.direction === dir) ?? activeEntries[0];
    if (!entry) {
      setStatus("Select a square in a word, then reveal that word.");
      return;
    }
    setLetters((current) => {
      const next = { ...current };
      for (const cell of entryCells(entry)) next[keyOf(cell.row, cell.col)] = puzzle.grid[cell.row]?.[cell.col]?.letter ?? "";
      return next;
    });
    setStatus(`${entry.number} ${entry.direction} is filled in.`);
  }

  return (
    <div className="xw-player no-print">
      <div className="quiz-controls" role="tablist" aria-label="Crossword level">
        <button
          type="button"
          className={`quiz-switch${level === "kid" ? " on" : ""}`}
          role="tab"
          aria-selected={level === "kid"}
          onClick={() => setLevelParam(path, "kid")}
        >
          Kid
        </button>
        <button
          type="button"
          className={`quiz-switch${level === "adult" ? " on" : ""}`}
          role="tab"
          aria-selected={level === "adult"}
          onClick={() => setLevelParam(path, "adult")}
        >
          Adult
        </button>
        <p className="quiz-hint">
          {level === "kid"
            ? "Kid grid: shorter words from this week's classroom stories."
            : "Adult grid: a fuller puzzle from this week's stories."}{" "}
          Arrow keys move. Type a letter to fill a square.
        </p>
      </div>
      <div className="xw-layout">
        <div
          className="xw-grid"
          role="grid"
          aria-label={`${level === "kid" ? "Kid" : "Adult"} crossword grid, ${puzzle.size} by ${puzzle.size}`}
          style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }}
        >
          {puzzle.grid.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              if (cell.black) {
                return <div key={keyOf(rowIndex, colIndex)} className="xw-cell is-black" role="gridcell" aria-hidden="true" />;
              }
              const key = keyOf(rowIndex, colIndex);
              const inWord = activeEntries.some((entry) =>
                entryCells(entry).some((item) => item.row === rowIndex && item.col === colIndex),
              );
              const isActive = active?.row === rowIndex && active?.col === colIndex;
              return (
                <div
                  key={key}
                  className={`xw-cell${inWord ? " is-word" : ""}${isActive ? " is-active" : ""}${checked[key] ? ` is-${checked[key]}` : ""}`}
                  role="gridcell"
                >
                  {cell.number ? <span className="xw-num">{cell.number}</span> : null}
                  <input
                    ref={(node) => {
                      inputs.current[key] = node;
                    }}
                    value={letters[key] ?? ""}
                    maxLength={1}
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-label={`Row ${rowIndex + 1}, column ${colIndex + 1}${cell.number ? `, clue ${cell.number}` : ""}`}
                    onFocus={() => {
                      const keyName = keyOf(rowIndex, colIndex);
                      const already = focused.current === keyName;
                      focused.current = keyName;
                      setActive({ row: rowIndex, col: colIndex });
                      const across = puzzle.across.some((entry) =>
                        entryCells(entry).some((cell) => cell.row === rowIndex && cell.col === colIndex),
                      );
                      const down = puzzle.down.some((entry) =>
                        entryCells(entry).some((cell) => cell.row === rowIndex && cell.col === colIndex),
                      );
                      if (already && across && down) setDir((current) => (current === "across" ? "down" : "across"));
                      else if (across && !down) setDir("across");
                      else if (down && !across) setDir("down");
                      else if (!already && across) setDir("across");
                    }}
                    onChange={(event) => writeLetter(rowIndex, colIndex, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Backspace") {
                        event.preventDefault();
                        if (letters[key]) {
                          setLetters((current) => ({ ...current, [key]: "" }));
                          return;
                        }
                        const next = nextCell(puzzle, rowIndex, colIndex, dir, -1);
                        if (next) {
                          setLetters((current) => ({ ...current, [keyOf(next.row, next.col)]: "" }));
                          focusCell(next.row, next.col);
                        }
                        return;
                      }
                      if (event.key === "ArrowRight") {
                        event.preventDefault();
                        setDir("across");
                        const next = nextCell(puzzle, rowIndex, colIndex, "across", 1);
                        if (next) focusCell(next.row, next.col);
                      } else if (event.key === "ArrowLeft") {
                        event.preventDefault();
                        setDir("across");
                        const next = nextCell(puzzle, rowIndex, colIndex, "across", -1);
                        if (next) focusCell(next.row, next.col);
                      } else if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setDir("down");
                        const next = nextCell(puzzle, rowIndex, colIndex, "down", 1);
                        if (next) focusCell(next.row, next.col);
                      } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setDir("down");
                        const next = nextCell(puzzle, rowIndex, colIndex, "down", -1);
                        if (next) focusCell(next.row, next.col);
                      } else if (event.key === " " || event.key === "Enter") {
                        event.preventDefault();
                        setDir((current) => (current === "across" ? "down" : "across"));
                      }
                    }}
                  />
                </div>
              );
            }),
          )}
        </div>
        <div className="xw-side">
          <div className="pack-actions">
            <button type="button" className="btn btn-ink" onClick={checkPuzzle}>
              Check
            </button>
            <button type="button" className="btn btn-outline" onClick={revealWord}>
              Reveal word
            </button>
            <button type="button" className="btn btn-outline" onClick={revealPuzzle}>
              Reveal puzzle
            </button>
          </div>
          <p className="hint" role="status" aria-live="polite">
            {status}
          </p>
          <CrosswordClues puzzle={puzzle} active={activeEntries} onPick={(entry) => {
            setDir(entry.direction);
            focusCell(entry.row, entry.col);
          }} />
        </div>
      </div>
    </div>
  );
}

export function CrosswordClues({
  puzzle,
  active,
  onPick,
}: {
  puzzle: CrosswordPuzzle;
  active?: readonly CrosswordEntry[];
  onPick?: (entry: CrosswordEntry) => void;
}) {
  const activeKeys = new Set((active ?? []).map((entry) => `${entry.direction}-${entry.number}`));
  return (
    <div className="xw-clues">
      {(["across", "down"] as const).map((direction) => (
        <section key={direction} aria-labelledby={`${puzzle.level}-${direction}`}>
          <h2 id={`${puzzle.level}-${direction}`}>{direction === "across" ? "Across" : "Down"}</h2>
          <ol>
            {puzzle[direction].map((entry) => {
              const current = activeKeys.has(`${entry.direction}-${entry.number}`);
              return (
                <li key={`${entry.direction}-${entry.number}`} className={current ? "is-active" : undefined}>
                  {onPick ? (
                    <button type="button" className="xw-clue-btn" onClick={() => onPick(entry)}>
                      {entry.number}. {entry.clue}
                    </button>
                  ) : (
                    <span>
                      {entry.number}. {entry.clue}
                    </span>
                  )}{" "}
                  <Link href={entry.storyPath}>Read the story</Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
