/** One line of a list, and the lines indented under it */
export type Item = { marker?: string; text: string; items: Item[] };
export type Block =
  | { type: "text"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: Item[] };
export type Clause = { number?: string; blocks: Block[] };
export type LegalSection = {
  id: string;
  number?: string;
  title: string;
  clauses: Clause[];
};

/** Turns the text of a policy (content/legal) into sections and clauses. */
export function parseLegal(source: string) {
  const [head, ...rest] = source.split(/^## /m);
  const updated = /^Last updated: (.+)$/m.exec(head)?.[1] ?? "";
  const intro = head
    .split("\n")
    .filter((line) => line && !/^(#|---|\*\*D2A|Last updated)/.test(line));

  const sections = rest.map((part): LegalSection => {
    const [heading, ...lines] = part.split("\n");
    const [, number, title] = /^(?:(\d+)\. )?(.+)$/.exec(heading)!;
    return {
      id: number ? `section-${number}` : title.toLowerCase(),
      number,
      title,
      clauses: parseClauses(lines),
    };
  });
  return { updated, intro, sections };
}

function parseClauses(lines: string[]) {
  const clauses: Clause[] = [{ blocks: [] }];

  for (const line of lines) {
    if (!line.trim() || line === "---") continue;

    const heading = /^\*\*\d+\.\d+ (.+)\*\*$/.exec(line);
    const clause = /^(\d+\.\d+) (.+)$/.exec(line);
    const item = /^( *)(?:-|(\([a-z]\))) (.+)$/.exec(line);
    if (clause) clauses.push({ number: clause[1], blocks: [] });

    const { blocks } = clauses[clauses.length - 1];
    const last = blocks[blocks.length - 1];
    if (heading) {
      blocks.push({ type: "heading", text: heading[1] });
    } else if (item) {
      const [, indent, marker, text] = item;
      const next: Item = { marker, text, items: [] };
      if (last?.type !== "list") blocks.push({ type: "list", items: [next] });
      else if (indent) last.items[last.items.length - 1].items.push(next);
      else last.items.push(next);
    } else {
      blocks.push({ type: "text", text: clause ? clause[2] : line.trim() });
    }
  }
  return clauses.filter(({ blocks }) => blocks.length > 0);
}
