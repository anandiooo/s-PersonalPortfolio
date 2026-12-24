import type { ComponentPropsWithoutRef } from "react";

import { Figure } from "./Figure";

/** A link to another site opens in a new tab. */
function MdxAnchor({
  href = "",
  children,
  ...rest
}: ComponentPropsWithoutRef<"a">) {
  const isExternal = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}

/** A picture without a description or a size stops the build. */
function MdxImage({
  src,
  alt,
  width,
  height,
}: ComponentPropsWithoutRef<"img">) {
  const label = typeof src === "string" ? src : String(src);

  if (!alt) {
    throw new Error(
      `The picture "${label}" has no alt text. Say what it shows.`,
    );
  }

  if (typeof width !== "number" || typeof height !== "number") {
    throw new Error(
      `The picture "${label}" has no size. Write <Figure src="${label}" alt="..." width={1600} height={1000} /> so the text can't jump while it loads.`,
    );
  }

  return <Figure src={label} alt={alt} width={width} height={height} />;
}

/**
 * What the text of a project can use. Everything else is plain HTML, styled by
 * `.prose` in globals.css. `Steps` is added per project.
 */
export const mdxComponents = {
  // A box that scrolls must be reachable by keyboard.
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <pre tabIndex={0} {...props} />
  ),
  a: MdxAnchor,
  img: MdxImage,
  Figure,
};
