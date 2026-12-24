import { site } from "@site";

export type ChapterId = (typeof site.story.chapters)[number]["id"];

/** A chapter of the home page's story: its title and its bridge line. */
export function chapter(id: ChapterId) {
  const entry = site.story.chapters.find((c) => c.id === id);
  if (!entry) throw new Error(`unknown chapter: ${id}`);
  const bridges: Partial<Record<ChapterId, string>> = site.story.bridges;
  return { title: entry.title, bridge: bridges[id] };
}
