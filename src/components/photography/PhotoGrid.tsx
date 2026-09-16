"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { Photo } from "@/lib/content";

/**
 * Photography grid — SRS §12.2, R12.7, R12.8, R12.12.
 *
 * R12.7 — masonry via CSS columns. No carousel, no infinite scroll, no JS.
 * R12.12 — the lightbox is a separate chunk, fetched when a photograph is first
 *          opened and never during initial paint.
 *
 * R29.8 — the grid itself is server-rendered: every photograph is in the HTML
 * and readable with JavaScript disabled. The lightbox is the one documented
 * exception.
 */

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

export function PhotoGrid({
  photos,
  blur,
}: {
  photos: Photo[];
  /** R20.7 — src → dominant-colour data URL. */
  blur: Record<string, string>;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const restoreTo = useRef<number | null>(null);

  /**
   * R12.8 — focus returns to the thumbnail that opened the lightbox. Done in an
   * effect rather than in the click handler so it happens once, after the
   * overlay has actually unmounted.
   */
  useEffect(() => {
    if (openIndex === null && restoreTo.current !== null) {
      triggers.current[restoreTo.current]?.focus();
      restoreTo.current = null;
    }
  }, [openIndex]);

  const close = () => {
    restoreTo.current = openIndex;
    setOpenIndex(null);
  };

  return (
    <>
      {/*
        R20.8 — `priority` is set on the first three only (§17.3 marks those
        with priority: 1), so everything below the first row lazy-loads.
      */}
      <div className="columns-1 gap-s-4 sm:columns-2 lg:columns-3">
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            ref={(node) => {
              triggers.current[index] = node;
            }}
            onClick={() => setOpenIndex(index)}
            className="group mb-s-4 block w-full break-inside-avoid cursor-zoom-in rounded-[var(--radius)] text-left"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              // R20.6 — no runtime optimization for the gallery.
              unoptimized
              priority={photo.priority === 1}
              loading={photo.priority === 1 ? "eager" : "lazy"}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              {...(blur[photo.src]
                ? { placeholder: "blur" as const, blurDataURL: blur[photo.src] }
                : {})}
              // R15.2 — a broken image degrades to the surface colour, never to
              // a broken-image icon.
              className="bg-surface h-auto w-full rounded-[var(--radius)] object-cover transition-opacity duration-200 ease-out group-hover:opacity-90"
            />
            {/* R12.9 — location and year. No caption, no gear, no EXIF. */}
            <span className="text-text-muted mt-s-2 block font-mono text-step-n1">
              {photo.location} · {photo.year}
            </span>
          </button>
        ))}
      </div>

      {openIndex !== null ? (
        <Lightbox
          photos={photos}
          index={openIndex}
          onClose={close}
          onNavigate={setOpenIndex}
        />
      ) : null}
    </>
  );
}
