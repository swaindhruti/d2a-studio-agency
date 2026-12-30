/** Structured data for search engines and AI assistants (lib/schema.ts). */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // A "<" in the text could otherwise end the script early
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
