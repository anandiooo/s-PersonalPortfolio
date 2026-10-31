"use client";

import { useState, useMemo, type ChangeEvent } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ArchiveItem } from "@/lib/content";

/**
 * Work archive — SRS §10 / R10.1–R10.3.
 *
 * Filterable list of all work entries. Client component for filter state.
 * R10.3 — filtering happens in the client over pre-rendered items.
 */
export function WorkArchive({
  initialEntries,
  years,
  types,
  heading,
  index,
}: {
  initialEntries: ArchiveItem[];
  years: number[];
  types: ArchiveItem["type"][];
  heading: string;
  index?: string;
}) {
  const [selectedYear, setSelectedYear] = useState<number | "all">("all");
  const [selectedType, setSelectedType] = useState<ArchiveItem["type"] | "all">("all");

  const filteredEntries = useMemo(() => {
    return initialEntries.filter((entry) => {
      const yearMatch = selectedYear === "all" || entry.year === selectedYear;
      const typeMatch = selectedType === "all" || entry.type === selectedType;
      return yearMatch && typeMatch;
    });
  }, [initialEntries, selectedYear, selectedType]);

  const handleYearChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedYear(event.target.value === "all" ? "all" : Number(event.target.value));
  };

  const handleTypeChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedType(event.target.value as ArchiveItem["type"] | "all");
  };

  return (
    <section
      id="work-archive"
      aria-labelledby="work-archive-heading"
      className="flex flex-col gap-s-8"
    >
      <SectionHeading id="work-archive-heading" index={index}>
        {heading}
      </SectionHeading>

      {/* Filter chips — R10.2 */}
      <div className="flex flex-wrap items-center gap-s-3" role="group" aria-label="Filter work">
        <span className="text-text-muted font-mono text-step-n1 shrink-0">Filter:</span>

        <div className="flex flex-wrap gap-s-2" role="radiogroup" aria-label="Filter by year">
          <label className="cursor-pointer">
            <input
              type="radio"
              name="year-filter"
              value="all"
              checked={selectedYear === "all"}
              onChange={handleYearChange}
              className="sr-only"
            />
            <span
              className={`border-border inline-flex items-center rounded-[var(--radius-pill)] border px-s-3 py-1 font-mono text-step-n1 transition-colors duration-200 ease-out ${
                selectedYear === "all"
                  ? "bg-accent text-accent border-accent"
                  : "text-text-muted hover:border-text"
              }`}
            >
              All
            </span>
          </label>
          {years.map((year) => (
            <label key={year} className="cursor-pointer">
              <input
                type="radio"
                name="year-filter"
                value={year}
                checked={selectedYear === year}
                onChange={handleYearChange}
                className="sr-only"
              />
              <span
                className={`border-border inline-flex items-center rounded-[var(--radius-pill)] border px-s-3 py-1 font-mono text-step-n1 transition-colors duration-200 ease-out ${
                  selectedYear === year
                    ? "bg-accent text-accent border-accent"
                    : "text-text-muted hover:border-text"
                }`}
              >
                {year}
              </span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-s-2" role="radiogroup" aria-label="Filter by type">
          <label className="cursor-pointer">
            <input
              type="radio"
              name="type-filter"
              value="all"
              checked={selectedType === "all"}
              onChange={handleTypeChange}
              className="sr-only"
            />
            <span
              className={`border-border inline-flex items-center rounded-[var(--radius-pill)] border px-s-3 py-1 font-mono text-step-n1 transition-colors duration-200 ease-out ${
                selectedType === "all"
                  ? "bg-accent text-accent border-accent"
                  : "text-text-muted hover:border-text"
              }`}
            >
              All
            </span>
          </label>
          {types.map((type) => (
            <label key={type} className="cursor-pointer">
              <input
                type="radio"
                name="type-filter"
                value={type}
                checked={selectedType === type}
                onChange={handleTypeChange}
                className="sr-only"
              />
              <span
                className={`border-border inline-flex items-center rounded-[var(--radius-pill)] border px-s-3 py-1 font-mono text-step-n1 transition-colors duration-200 ease-out ${
                  selectedType === type
                    ? "bg-accent text-accent border-accent"
                    : "text-text-muted hover:border-text"
                }`}
              >
                {type}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-text-muted text-step-n1 font-mono" aria-live="polite">
        {filteredEntries.length} of {initialEntries.length} projects
      </p>

      {/* Work grid */}
      <ul className="grid gap-s-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
        {filteredEntries.map((entry) => (
          <li key={entry.slug}>
            <article className="bg-surface border-border relative flex h-full flex-col rounded-[var(--radius)] border p-s-4 sm:p-s-6 transition-colors duration-200 ease-out hover:border-text">
              <div className="flex flex-wrap items-center gap-s-3">
                <Badge>{entry.type}</Badge>
                <span className="text-text-muted font-mono text-step-n1 tabular-nums">
                  {entry.year}
                </span>
              </div>

              <div className="flex flex-col flex-1 gap-s-3 mt-s-4">
                <h3 className="text-step-1 font-semibold">
                  <Link
                    href={`/work/${entry.slug}`}
                    className="text-text hover:text-accent no-underline transition-colors duration-200 ease-out"
                  >
                    {entry.title}
                  </Link>
                </h3>

                <p className="text-text-muted max-w-[var(--measure)]">
                  {entry.shortDescription}
                </p>

                {entry.technologies.length > 0 ? (
                  <p className="text-text-muted font-mono text-step-n1">
                    {entry.technologies.join(" · ")}
                  </p>
                ) : null}
              </div>

              <div className="mt-s-4">
                <div
                  className="bg-bg border-border w-full aspect-16/10 rounded-[var(--radius)] border object-cover"
                  style={{
                    backgroundImage: `url(${entry.cover})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                />
                <div className="flex items-end gap-s-4 mt-s-4 min-h-11">
                  {Object.entries(entry.links)
                    .filter(([, href]) => typeof href === "string" && href.length > 0)
                    .map(([key, href]) => (
                      <a
                        key={key}
                        href={href as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:decoration-accent inline-flex min-h-11 min-w-11 items-center text-step-n1 underline decoration-1 underline-offset-4 text-text-muted hover:text-text transition-colors duration-200 ease-out"
                      >
                        {key === "github" ? "Code" : key}
                      </a>
                    ))}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {filteredEntries.length === 0 && (
        <p className="text-text-muted text-center py-s-12" role="status">
          No projects match the selected filters.
        </p>
      )}
    </section>
  );
}