import { Section } from "@/components/ui/section";
import { stack, stackHeading, type Tech } from "@/content/site";

const SIZE: Record<Tech["size"], string> = {
  xs: "tw tw-xs",
  s: "tw",
  m: "tw tw-m",
  l: "tw tw-l",
  xl: "tw tw-xl",
};

export function Stack() {
  return (
    <Section id="stack" heading={stackHeading}>
      <ul className="tw-cloud" aria-label="Technologies we work with">
        {stack.map((tech) => (
          <li
            key={tech.name}
            className={SIZE[tech.size]}
            data-delay={tech.delay}
          >
            <span className="tw-cat" aria-hidden="true">
              {tech.category}
            </span>
            {tech.name}
            <span className="sr-only"> ({tech.category})</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
