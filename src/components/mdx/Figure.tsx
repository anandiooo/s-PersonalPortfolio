import Image from "next/image";

/**
 * In-body figure — SRS R11.6, §20.2, §24.2.
 *
 * Dimensions and alt text are both required by the type, and MDX's raw `img` is
 * mapped here (see MDXComponents) so neither can be omitted by accident. The
 * build fails rather than shipping an unsized image and a layout shift.
 */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  priority?: boolean;
}) {
  return (
    // R15.2 — a broken image degrades to the placeholder colour rather than the
    // browser's broken-image icon. The surface tint is what shows through.
    // §27 — reveals on scroll, on its own inside the narrative.
    <figure data-reveal className="bg-surface rounded-[var(--radius)]">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        sizes="(max-width: 768px) 100vw, 68ch"
        className="rounded-[var(--radius)] h-auto w-full"
      />
      {caption ? (
        <figcaption className="text-text-muted mt-s-2 text-step-n1">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
