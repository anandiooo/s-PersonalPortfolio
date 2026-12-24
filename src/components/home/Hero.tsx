import Link from "next/link";
import type { CSSProperties } from "react";

import { ContactActions } from "@/components/layout/ContactActions";
import { ModelPicker } from "@/components/work/ModelPicker";
import { getAllWork } from "@/lib/content";
import { site } from "@site";

/** Who this is, the one line to remember, and the model picker as proof. */
export function Hero() {
  const lead = getAllWork().find((entry) => entry.models);
  return (
    <section aria-labelledby="hero-name" className="hero">
      <div className="flex flex-col gap-s-6">
        <h1 id="hero-name" className="text-step-1 font-semibold">
          {site.name}
        </h1>
        <p className="hero-line display">
          {site.headline.split(" ").map((word, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>
        <p className="text-text-muted text-step-1">{site.level}</p>
        <ContactActions />
      </div>
      {lead?.models ? (
        <div className="flex flex-col gap-s-3">
          <ModelPicker models={lead.models} id="hero-model" />
          <p className="text-step-n1">
            <Link
              href={`/${lead.slug}`}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              Read how {lead.title} was built
            </Link>
          </p>
        </div>
      ) : null}
    </section>
  );
}
