import Link from "next/link";
import { QrCode } from "@/components/qr-code";
import type { CrosswordPuzzle } from "@/lib/crossword";
import { CROSSWORD_PRINT_URL } from "@/lib/crossword";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/site.config";

function PrintGrid({ puzzle, filled }: { puzzle: CrosswordPuzzle; filled: boolean }) {
  return (
    <table className="xw-print-grid">
      <caption className="sr">
        {filled ? "Answer key" : "Crossword grid"} for the {puzzle.level} puzzle, {puzzle.size} by {puzzle.size}.
      </caption>
      <tbody>
        {puzzle.grid.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, colIndex) => (
              <td key={colIndex} className={cell.black ? "is-black" : undefined}>
                {cell.black ? null : (
                  <>
                    {cell.number ? <span className="xw-num">{cell.number}</span> : null}
                    {filled ? cell.letter : ""}
                  </>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PrintClues({ puzzle }: { puzzle: CrosswordPuzzle }) {
  return (
    <div className="xw-clues">
      {(["across", "down"] as const).map((direction) => (
        <section key={direction}>
          <h2>{direction === "across" ? "Across" : "Down"}</h2>
          <ol>
            {puzzle[direction].map((entry) => (
              <li key={`${entry.direction}-${entry.number}`}>
                {entry.number}. {entry.clue}{" "}
                <Link href={entry.storyPath}>{entry.storyTitle}</Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export function CrosswordPrintSheet({
  puzzle,
  rangeLabel,
}: {
  puzzle: CrosswordPuzzle;
  rangeLabel: string;
}) {
  const qrValue = absoluteUrl("/crossword");
  return (
    <div className={`xw-print xw-print-${puzzle.level}`}>
      <section className="xw-print-page">
        <p className="kicker">
          {puzzle.level === "kid" ? "Kid crossword" : "Adult crossword"} · {rangeLabel}
        </p>
        <h2>Good News Crossword</h2>
        <PrintGrid puzzle={puzzle} filled={false} />
        <PrintClues puzzle={puzzle} />
        <p className="xw-print-foot">
          <QrCode value={qrValue} title={`QR code for ${siteConfig.domain}/crossword`} className="xw-qr" />
          <span>
            Play online at {CROSSWORD_PRINT_URL}
            <br />
            {qrValue.replace(/^https:\/\//, "")}
          </span>
        </p>
      </section>
      <section className="xw-print-page xw-print-key">
        <h2>Answer key</h2>
        <p>
          {puzzle.level === "kid" ? "Kid" : "Adult"} crossword · {rangeLabel}
        </p>
        <PrintGrid puzzle={puzzle} filled />
        <ol className="xw-key-list">
          {puzzle.entries.map((entry) => (
            <li key={`${entry.direction}-${entry.number}`}>
              {entry.number} {entry.direction}: {entry.answer}
            </li>
          ))}
        </ol>
        <p className="xw-print-foot">
          <QrCode value={qrValue} title={`QR code for ${siteConfig.domain}/crossword`} className="xw-qr" />
          <span>More puzzles at {CROSSWORD_PRINT_URL}</span>
        </p>
      </section>
    </div>
  );
}
