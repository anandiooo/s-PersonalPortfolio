import Image from "next/image";

import type { WorkFrontmatter } from "@/lib/schema";

/**
 * Pictures of the app running. Every frame has the same shape, so a phone's tall
 * picture and a laptop's wide one can stand next to each other.
 */
export function Shots({ shots = [] }: { shots?: WorkFrontmatter["shots"] }) {
  if (shots.length === 0) return null;
  return (
    <ul className="shots">
      {shots.map((shot) => (
        <li key={shot.caption}>
          <figure className="flex flex-col gap-s-2">
            <Image
              src={shot.src}
              alt={shot.caption}
              width={1600}
              height={1000}
              sizes="(min-width: 640px) 50vw, 100vw"
              className="bg-surface aspect-[16/10] w-full rounded-[12px] object-contain"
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
