import Link from "next/link";

import { AppIcon } from "@/components/work/AppIcon";
import { getAllWork } from "@/lib/content";

/**
 * Every project as an app: its icon, its name and a few words. It leads to the
 * project on this page (`#`) or to the project's own page (`/`). Names say
 * `translate="no"` everywhere, or a translated page calls echo "gema".
 */
export function Lineup({ to }: { to: "#" | "/" }) {
  const Tag = to === "/" ? Link : "a";
  return (
    <ul className="lineup">
      {getAllWork().map(({ slug, title, tagline, toy }) => (
        <li key={slug}>
          <Tag href={`${to}${slug}`}>
            <AppIcon title={title} toy={toy} />
            <strong translate="no">{title}</strong>
            <span>{tagline}</span>
          </Tag>
        </li>
      ))}
    </ul>
  );
}
