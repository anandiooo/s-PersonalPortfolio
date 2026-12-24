import Image from "next/image";

import { ContactActions } from "@/components/layout/ContactActions";
import { ToyIcon } from "@/components/toys/ToyIcon";
import { getAllWork } from "@/lib/content";
import { showMocks } from "@/lib/mock";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

/**
 * Name, one line, photo. The things around them are links to the toys below.
 * A live build leaves the photo out until it is a real one.
 */
export function Hero() {
  const standIn = isPlaceholderSrc(site.portrait);
  const things = getAllWork().flatMap(({ slug, title, toy }) =>
    toy ? [{ slug, title, toy }] : [],
  );

  return (
    <section aria-labelledby="hero-name" className="hello">
      <div className="hello-text">
        <h1 id="hero-name" className="display">
          {site.name}
        </h1>
        <p className="hello-line">{site.headline}</p>
        <p className="text-text-muted">{site.level}</p>
        <ContactActions />
      </div>
      {standIn && !showMocks ? null : (
        <figure className="hello-photo">
          <Image
            src={site.portrait}
            alt={standIn ? "" : site.name}
            width={920}
            height={920}
            sizes="(min-width: 64rem) 20rem, 15rem"
            preload
          />
          {standIn ? (
            <figcaption>Stand-in until you add your photo</figcaption>
          ) : null}
        </figure>
      )}
      <ul className="hello-things">
        {things.map((thing) => (
          <li key={thing.slug} data-toy={thing.toy}>
            <a href={`#${thing.slug}`}>
              <ToyIcon name={thing.toy} />
              <span>{thing.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
