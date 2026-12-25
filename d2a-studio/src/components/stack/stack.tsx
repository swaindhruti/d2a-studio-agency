import { Section } from "@/components/ui/section";
import { stack, stackHeading, type Tech } from "@/content/site";

const SIZE: Record<Tech["size"], { className: string; rem: number }> = {
  xs: { className: "tw tw-xs", rem: 1.125 },
  s: { className: "tw", rem: 1.5 },
  m: { className: "tw tw-m", rem: 2.25 },
  l: { className: "tw tw-l", rem: 3.5 },
  xl: { className: "tw tw-xl", rem: 5 },
};

/** Which colour family each category's bricks belong to (stack.css) */
const FAMILY: Record<string, string> = {
  Language: "language",
  Database: "data",
  "AI & RAG": "ai",
  "Distributed systems": "systems",
  APIs: "systems",
  Realtime: "systems",
  Frontend: "interface",
  Mobile: "interface",
  Styling: "interface",
  Backend: "platform",
  Cloud: "platform",
  "Cloud & ops": "platform",
  "CI/CD": "platform",
  Observability: "platform",
};

/** Enough strips that they look equally wide on every brick */
const stripCount = ({ name, size }: Tech) =>
  Math.max(4, Math.round((name.length * 0.55 * SIZE[size].rem) / 0.95));

/**
 * The tech stack, as a stack: every name arrives as a brick, and the bricks
 * pile up from the bottom before they open (lib/stack-wall.ts).
 */
export function Stack() {
  return (
    <Section id="stack" heading={stackHeading}>
      <ul className="tw-cloud" aria-label="Technologies we work with">
        {stack.map((tech) => (
          <li
            key={tech.name}
            className={SIZE[tech.size].className}
            data-family={FAMILY[tech.category]}
          >
            <span className="tw-brick" aria-hidden="true">
              {Array.from({ length: stripCount(tech) }, (_, i) => (
                <span
                  key={i}
                  style={{
                    backgroundPosition: `0 0, 0 ${(45 + Math.sin(i * 1.7) * 28 + Math.sin(i * 0.37) * 12).toFixed(1)}%`,
                  }}
                />
              ))}
            </span>
            <span className="tw-cat" aria-hidden="true">
              {tech.category}
            </span>
            <span className="tw-word">{tech.name}</span>
            <span className="sr-only"> ({tech.category})</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
