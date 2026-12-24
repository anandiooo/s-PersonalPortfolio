import Image from "next/image";

/** A picture inside the text of a project. */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <figure data-reveal className="bg-surface rounded-[var(--radius)]">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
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
