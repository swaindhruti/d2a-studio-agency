/** Wraps each letter so the controller can move it on its own. */
export function SplitLetters({ text, part }: { text: string; part: string }) {
  return Array.from(text, (letter, index) => (
    <span key={index} data-part={part} className="inline-block">
      {letter}
    </span>
  ));
}

/** The giant "Offtrack." wordmark, letter by letter. */
export function SplitWordmark({ part }: { part: string }) {
  return (
    <span aria-hidden>
      <SplitLetters text="Off" part={part} />
      <span className="inline-flex italic">
        <SplitLetters text="track" part={part} />
      </span>
      <span data-part={part} className="inline-block text-brand">
        .
      </span>
    </span>
  );
}
