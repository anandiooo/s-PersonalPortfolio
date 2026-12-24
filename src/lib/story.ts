import { site } from "@site";

export type ChapterId = (typeof site.story.chapters)[number]["id"];

export function chapter(id: ChapterId) {
  const entry = site.story.chapters.find((c) => c.id === id);
  if (!entry) throw new Error(`unknown chapter: ${id}`);
  return { title: entry.title };
}
