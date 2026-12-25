import Image from "next/image";
import { Fragment } from "react";

import { ContactActions } from "@/components/layout/ContactActions";
import { getAllWork } from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

const COUNT = ["", "one", "two", "three", "four", "five", "six", "seven"];

/**
 * "Building echo with four teammates, and Chiro on my own.", from content/work.
 * A line ends between two projects when it can, not in the middle of one.
 */
function Now({ work }: { work: ReturnType<typeof getAllWork> }) {
  return work.map(({ slug, title, teamSize }, i) => {
    const others = teamSize - 1;
    const last = i === work.length - 1;
    return (
      <Fragment key={slug}>
        {i === 0 ? null : " "}
        <span className="inline-block">
          {i === 0 ? "Building " : last ? "and " : null}
          <a href={`#${slug}`} translate="no">
            {title}
          </a>
          {others === 0
            ? " on my own"
            : ` with ${COUNT[others] ?? others} teammate${others === 1 ? "" : "s"}`}
          {last ? "." : ","}
        </span>
      </Fragment>
    );
  });
}

/**
 * The name, with the portrait as the dot on its i. Under it: who the owner is,
 * what they do and what they are doing now. Without a real portrait, a live
 * build keeps the plain dot.
 */
export function Hero() {
  const [first, ...rest] = site.name.split(" ");
  const portrait =
    isPlaceholderSrc(site.portrait) && !showMocks ? null : site.portrait;
  const at = portrait ? first.indexOf("i") : -1;
  const current = getAllWork().filter((work) => work.status === "in-progress");

  return (
    <section
      aria-labelledby="hero-name"
      className="hello"
      data-face={at < 0 ? undefined : ""}
    >
      <h1 id="hero-name" className="sr-only">
        {site.hello} <span translate="no">{site.name}</span>
      </h1>
      <div aria-hidden="true" className="name display">
        <p className="name-side">{site.hello}</p>
        <p translate="no" className="name-line">
          {portrait && at >= 0 ? (
            <>
              {first.slice(0, at)}
              <span className="name-i">
                ı
                <span className="face">
                  <Image
                    src={portrait}
                    alt=""
                    width={460}
                    height={460}
                    sizes="(min-width: 64rem) 21rem, 9rem"
                    preload
                  />
                </span>
              </span>
              {first.slice(at + 1)}
            </>
          ) : (
            first
          )}
        </p>
      </div>
      <div className="hello-rest">
        <p aria-hidden="true" translate="no" className="name-side display">
          {rest.join(" ")}
        </p>
        <div className="hello-text">
          <p className="hello-line">
            {/* A word like "real-world" stays on one line. */}
            {site.headline.split(/(\S+-\S+)/).map((text, i) =>
              i % 2 ? (
                <span key={i} className="whitespace-nowrap">
                  {text}
                </span>
              ) : (
                text
              ),
            )}
          </p>
          <ContactActions />
        </div>
      </div>
      <dl className="hello-facts">
        {site.facts.map(({ label, text }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
        {current.length > 0 ? (
          <div>
            <dt>{site.nowLabel}</dt>
            <dd>
              <Now work={current} />
            </dd>
          </div>
        ) : null}
      </dl>
    </section>
  );
}
