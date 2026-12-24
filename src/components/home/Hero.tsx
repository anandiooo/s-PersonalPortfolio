import Image from "next/image";

import { ContactActions } from "@/components/layout/ContactActions";
import { showMocks } from "@/lib/mock";
import { isPlaceholderSrc } from "@/lib/placeholder";
import { site } from "@site";

/**
 * The greeting is inside the name: its "hi" is highlighted, and the portrait is
 * the dot on the i. Without a real portrait, a live build keeps the plain dot.
 */
export function Hero() {
  const [first, ...rest] = site.name.split(" ");
  const at = first.toLowerCase().indexOf("hi");
  const portrait =
    isPlaceholderSrc(site.portrait) && !showMocks ? null : site.portrait;

  return (
    <section
      aria-labelledby="hero-name"
      className="hello"
      data-face={portrait ? "" : undefined}
    >
      <h1 id="hero-name" className="sr-only">
        {site.hello} {site.name}
      </h1>
      <div aria-hidden="true" className="name display">
        <p className="name-side">{site.hello}</p>
        <p className="name-line">
          {at < 0 ? (
            first
          ) : (
            <>
              {first.slice(0, at)}
              <span className="name-hi">
                {first[at]}
                <span className="name-i">
                  {portrait ? "ı" : first[at + 1]}
                  {portrait ? (
                    <span className="face">
                      <Image
                        src={portrait}
                        alt=""
                        width={460}
                        height={460}
                        sizes="(min-width: 64rem) 18rem, 10rem"
                        preload
                      />
                    </span>
                  ) : null}
                </span>
              </span>
              {first.slice(at + 2)}
            </>
          )}
        </p>
      </div>
      <div className="hello-rest">
        <p aria-hidden="true" className="name-side display">
          {rest.join(" ")}
        </p>
        <div className="flex flex-col gap-s-6">
          <div className="flex flex-col gap-s-3">
            <p className="text-step-2 leading-[1.35] font-medium tracking-[-0.015em]">
              {site.headline}
            </p>
            <p className="text-text-muted">{site.level}</p>
          </div>
          <ContactActions />
        </div>
      </div>
    </section>
  );
}
