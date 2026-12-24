import Image from "next/image";

import { readCoverSvg } from "@/lib/content";

/** An SVG cover is inlined, so its lines take the page's own colours. */
export function Cover({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  if (src.endsWith(".svg")) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="cover"
        dangerouslySetInnerHTML={{ __html: readCoverSvg(src) }}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      sizes={sizes}
      priority={priority}
      className="cover aspect-16/10 w-full object-cover"
    />
  );
}
