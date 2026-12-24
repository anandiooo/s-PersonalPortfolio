import Image from "next/image";

import { showMocks } from "@/lib/mock";
import type { WorkFrontmatter } from "@/lib/schema";

/** Pictures of the app running. A shot without a file is a preview mockup. */
export function Shots({ shots = [] }: { shots?: WorkFrontmatter["shots"] }) {
  const visible = shots.filter((shot) => shot.src || showMocks);
  if (visible.length === 0) return null;
  return (
    <ul className="grid gap-s-6 sm:grid-cols-2">
      {visible.map((shot) => (
        <li key={shot.caption}>
          <figure className="flex flex-col gap-s-2">
            {shot.src ? (
              <Image
                src={shot.src}
                alt={shot.caption}
                width={1600}
                height={1000}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="border-border h-auto w-full border"
              />
            ) : (
              <div className="mockup aspect-16/10">Mockup</div>
            )}
            <figcaption className="text-text-muted text-step-n1">
              {shot.caption}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
