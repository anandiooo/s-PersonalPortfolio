"use client";

import { useEffect, useState } from "react";

/** How long the check mark stays, in milliseconds. */
const DONE = 2000;

/**
 * Copies one text, and shows a check mark when it did. Without JavaScript and on
 * paper it could do nothing, so it isn't there.
 */
export function CopyButton({
  text,
  label,
  className,
}: {
  text: string;
  /** What it copies, such as "Copy the email address". */
  label: string;
  className: string;
}) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => setDone(false), DONE);
    return () => window.clearTimeout(timer);
  }, [done]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() =>
          navigator.clipboard?.writeText(text).then(
            () => setDone(true),
            () => {}, // The browser said no. The address is still there to read.
          )
        }
        className={`${className} print:hidden [@media(scripting:none)]:hidden`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          {done ? (
            <path d="m5 12.75 4.75 4.75L19 7.25" strokeWidth="2" />
          ) : (
            <>
              <rect x="8.75" y="8.75" width="11.5" height="11.5" rx="2" />
              <path d="M15.25 8.5V5.75a2 2 0 0 0-2-2h-7.5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2H8.5" />
            </>
          )}
        </svg>
      </button>
      <span role="status" className="sr-only">
        {done ? "Copied" : ""}
      </span>
    </>
  );
}
