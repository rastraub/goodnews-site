import { PEN_PAL_GRADES_NOTE, PEN_PAL_PROMPTS } from "@/lib/pen-pals";
import { siteConfig } from "@/site.config";

function Blank({ wide = false }: { wide?: boolean }) {
  return <span className={wide ? "pen-blank wide" : "pen-blank"} aria-hidden="true" />;
}

export function PenPalLetter({
  headline,
  summary,
  placeLine,
  storyLine,
  credit,
}: {
  /** Printed headline. A blank sheet passes the words that label the empty story line. */
  headline: string;
  /** Kid-level summary already on the story. Omitted on the blank sheet. */
  summary?: string;
  placeLine?: string;
  /** Blank sheet: the class writes the story name here. */
  storyLine?: boolean;
  credit?: string;
}) {
  return (
    <article className="pen-letter">
      <p className="pen-kicker">{siteConfig.name} · Good News Pen Pals</p>
      <h2>{headline}</h2>
      {placeLine ? <p className="pen-meta">{placeLine}</p> : null}
      {storyLine ? (
        <p className="pen-story-line">
          Story we read: <Blank wide />
        </p>
      ) : null}
      {summary ? (
        <p className="pen-summary">{summary}</p>
      ) : (
        <>
          <p className="pen-label">What happened, in one paragraph</p>
          <div className="pen-lines short" aria-hidden="true" />
        </>
      )}
      <p className="pen-greet">
        Dear friends in <Blank wide />,
      </p>
      <ol className="pen-prompts">
        {PEN_PAL_PROMPTS.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ol>
      <p className="pen-label">Your letter</p>
      <div className="pen-lines" aria-hidden="true" />
      <p className="pen-label">Draw a picture</p>
      <div className="pen-draw" />
      <p className="pen-from">
        From <Blank /> (first name) in <Blank /> (town)
      </p>
      <p className="pen-foot">
        {PEN_PAL_GRADES_NOTE} First name only. School address, never a home address. A teacher reads this letter before it is sent.
        {credit ? ` ${credit}` : ""}
      </p>
    </article>
  );
}
