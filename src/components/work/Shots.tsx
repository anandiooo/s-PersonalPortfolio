import Image from "next/image";

import type { WorkFrontmatter } from "@/lib/schema";

/** Pictures of the app running. */
export function Shots({ shots = [] }: { shots?: WorkFrontmatter["shots"] }) {
  if (shots.length === 0) return null;
  return (
    <ul className="grid gap-s-6 sm:grid-cols-2">
      {shots.map((shot) => (
        <li key={shot.caption}>
          <figure className="flex flex-col gap-s-2">
            <Image
              src={shot.src}
              alt={shot.caption}
              width={1600}
              height={1000}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="h-auto w-full rounded-[12px]"
            />
            <figcaption className="text-text-muted text-step-n1">
              {shot.caption}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
