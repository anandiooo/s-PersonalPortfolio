import { serializeJsonLd } from "@/lib/metadata";

/**
 * Inline structured data (R31.4). A plain <script>, not next/script: JSON-LD is
 * not executable. Every value comes from site.config.ts or frontmatter, and `<`
 * is escaped regardless.
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
