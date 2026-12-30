import Link from "next/link";
import { site } from "@/content/site";

const PARTS =
  /(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\)|\b(?:clause|section) \d+(?:\.\d+)?)/;

/** A line of a policy, with its bold words, links and mentions of clauses. */
export function LegalText({ text }: { text: string }) {
  return text.split(PARTS).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;

    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (link) {
      const [, label, target] = link;
      if (target.startsWith("/"))
        return (
          <Link key={i} href={target}>
            {label}
          </Link>
        );
      return (
        <a key={i} href={target === "whatsapp" ? site.whatsappHref : target}>
          {label}
        </a>
      );
    }

    const mention = /^(?:clause|section) (\d+(?:\.\d+)?)$/.exec(part);
    if (mention)
      return (
        <a
          key={i}
          href={`#${mention[1].includes(".") ? "clause" : "section"}-${mention[1]}`}
        >
          {part}
        </a>
      );
    return part;
  });
}
