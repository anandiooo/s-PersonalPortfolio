import Image from "next/image";

/** The picture of a project that has no toy. */
export function Cover({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1000}
      sizes={sizes}
      className="stage aspect-[16/10] w-full object-cover"
    />
  );
}
