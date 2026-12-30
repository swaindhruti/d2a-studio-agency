import { Fragment } from "react";

/** A heading that fills the screen, with one sentence per line. */
export function Statement({ text }: { text: string }) {
  return (
    <h2 className="sv-statement">
      {text.split(/(?<=\.) /).map((sentence) => (
        <span key={sentence} className="block">
          {sentence.split(" ").map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="sv-word">{word}</span>
            </Fragment>
          ))}{" "}
        </span>
      ))}
    </h2>
  );
}
