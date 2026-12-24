import { ViewTransition } from "react";

import { ProjectHead } from "@/components/work/ProjectHead";
import { Stage } from "@/components/work/Stage";
import type { WorkEntry } from "@/lib/content";

/**
 * A project: what it is, then its toy. `level` is the level of its heading: 3 on
 * the home page, 1 at the top of its own page.
 */
export function Project({ entry, level }: { entry: WorkEntry; level: 1 | 3 }) {
  const Tag = level === 1 ? "div" : "article";
  return (
    <Tag className="project" data-toy={entry.toy}>
      <ProjectHead entry={entry} level={level} />
      {entry.toy ? (
        <p className="project-try">
          <strong>{entry.question}</strong> Try the mini version.
        </p>
      ) : null}
      <ViewTransition
        name={`work-cover-${entry.slug}`}
        share={{ "open-case": "morph", default: "none" }}
        default="none"
      >
        <div className="project-stage">
          <Stage entry={entry} sizes="(min-width: 74rem) 71rem, 100vw" />
        </div>
      </ViewTransition>
    </Tag>
  );
}
