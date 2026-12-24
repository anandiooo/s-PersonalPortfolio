import type { CSSProperties } from "react";

import type { WorkFrontmatter } from "@/lib/schema";

/**
 * How a project works, one step after the other. Written as `steps` in the
 * project's file and placed in its text with <Steps />.
 */
export function Steps({ steps }: { steps: WorkFrontmatter["steps"] }) {
  if (!steps) throw new Error("<Steps /> needs `steps` in the frontmatter.");
  return (
    <ol className="steps" data-reveal="steps">
      {steps.map(({ name, text }, i) => (
        <li key={name} style={{ "--i": i } as CSSProperties}>
          <strong>{name}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  );
}
