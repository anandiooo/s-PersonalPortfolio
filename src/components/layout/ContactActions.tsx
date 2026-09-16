import { Button } from "@/components/ui/Button";
import { site } from "@site";

/**
 * Contact actions — SRS §8.3, R8.2, R8.10, R14.2.
 *
 * R8.2 — email and CV are rendered with button treatment, never as plain links.
 * R8.10 — the email is a real `mailto:`, never obfuscated (R32.5).
 * R8.11 — there is no contact form anywhere on this site, by design.
 *
 * Server component: no client JS (§25).
 */
export function ContactActions({
  size = "default",
}: {
  size?: "default" | "compact";
}) {
  const compact = size === "compact";

  return (
    <div className="flex flex-wrap items-center gap-s-2">
      <Button
        href={`mailto:${site.email}`}
        variant="primary"
        className={compact ? "px-s-3 py-s-2" : ""}
      >
        Email
      </Button>
      <Button
        href={site.cv}
        variant="secondary"
        // R14.2 — the downloaded filename, not the URL.
        download={`${site.name}-CV.pdf`}
        className={compact ? "px-s-3 py-s-2" : ""}
      >
        CV
      </Button>
    </div>
  );
}
