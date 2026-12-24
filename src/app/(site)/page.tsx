import { ViewTransition } from "react";

import { Home } from "@/components/home/Home";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, personJsonLd } from "@/lib/metadata";
import { site } from "@site";

export const metadata = buildMetadata({
  title: site.title,
  description: `${site.role}, ${site.focus}.`,
  path: "/",
  pictureText: `${site.hello} ${site.name}. ${site.headline}`,
});

export default function HomePage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="flex flex-1 flex-col overflow-x-clip">
        <JsonLd data={personJsonLd()} />
        <Home />
      </div>
    </ViewTransition>
  );
}
