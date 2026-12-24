import { Toy } from "@/components/toys/Toy";
import { Cover } from "@/components/work/Cover";
import type { WorkEntry } from "@/lib/content";

/** A project's toy, or its cover picture when it has no toy. */
export function Stage({
  entry,
  sizes,
}: {
  entry: Pick<WorkEntry, "toy" | "cover" | "coverAlt">;
  sizes: string;
}) {
  if (entry.toy) return <Toy name={entry.toy} />;
  if (!entry.cover) return null;
  return <Cover src={entry.cover} alt={entry.coverAlt ?? ""} sizes={sizes} />;
}
