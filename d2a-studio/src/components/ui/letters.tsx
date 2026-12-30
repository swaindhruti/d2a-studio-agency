/**
 * Text split into letters, so each one can rise out of its word's mask.
 * Screen readers get the text in one piece.
 */
export function Letters({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="lt-word">
              {[...word].map((letter, j) => (
                <span key={j} className="lt">
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
