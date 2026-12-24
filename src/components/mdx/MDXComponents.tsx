import type { ComponentPropsWithoutRef } from "react";

import { MetricGrid } from "@/components/work/MetricGrid";

import { Callout } from "./Callout";
import { Figure } from "./Figure";

/**
 * The components available inside case-study MDX — SRS §24.2.
 *
 * Anything not listed renders as plain HTML styled by the `.prose` rules in
 * globals.css, which keeps the authoring surface deliberately small.
 */

/**
 * R32.3 — external links carry rel="noopener noreferrer". Internal links are
 * left untouched so client-side navigation still works.
 */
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

/**
 * R11.6 / §24.2 — MDX's raw `img` is mapped here so dimensions and alt text are
 * enforced rather than trusted. Both throw during the build, which is the point:
 * an unsized or unlabelled image is a build failure, not a warning.
 */
function MdxImage({
  src,
  alt,
  width,
  height,
}: ComponentPropsWithoutRef<"img">) {
  const label = typeof src === "string" ? src : String(src);

  if (!alt) {
    throw new Error(
      `MDX image "${label}" has no alt text. Every image needs meaningful alt text (R29.5); use alt="" only for a genuinely decorative image.`,
    );
  }

  if (typeof width !== "number" || typeof height !== "number") {
    throw new Error(
      `MDX image "${label}" has no explicit dimensions. Write <Figure src="${label}" alt="..." width={1600} height={1000} /> so the layout cannot shift (R11.6).`,
    );
  }

  return <Figure src={label} alt={alt} width={width} height={height} />;
}

export const mdxComponents = {
  h2: (props: ComponentPropsWithoutRef<"h2">) => <h2 {...props} />,
  h3: (props: ComponentPropsWithoutRef<"h3">) => <h3 {...props} />,
  p: (props: ComponentPropsWithoutRef<"p">) => <p {...props} />,
  ul: (props: ComponentPropsWithoutRef<"ul">) => <ul {...props} />,
  ol: (props: ComponentPropsWithoutRef<"ol">) => <ol {...props} />,
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote {...props} />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => <code {...props} />,
  // A scrollable code block must be reachable by keyboard to scroll it.
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <pre tabIndex={0} {...props} />
  ),
  a: MdxAnchor,
  img: MdxImage,
  // Authored explicitly inside MDX:
  Figure,
  Callout,
  MetricGrid,
};
