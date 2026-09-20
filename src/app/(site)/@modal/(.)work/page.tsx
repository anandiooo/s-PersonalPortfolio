import { ArchiveBody } from "@/components/work/ArchiveBody";
import { Modal } from "@/components/ui/Modal";

/**
 * Intercepted archive — the modal.
 *
 * The same interception as `(.)work/[slug]` one level up: `@modal` is a slot
 * rather than a segment, so `(.)work` matches `/work` at the route root. See that
 * file for the full note; the mechanism is identical and the reasons are the
 * same — the URL becomes `/work` so the view is shareable, and Back closes the
 * modal instead of leaving the page.
 *
 * ---------------------------------------------------------------------------
 * v3.8 — why the archive is a modal at all, and why it is this one.
 *
 * The reader's ask was that "View all work" open the same kind of dialog a
 * project opens in, but wider. That falls out of the existing architecture
 * rather than needing anything new: the slot holds ONE route at a time, so
 *
 *   `/`                    → nothing in the slot (default.tsx is null)
 *   "View all work"        → `/work` intercepted → this dialog
 *   a tile inside it       → `/work/[slug]` intercepted → the case-study dialog
 *
 * swaps the dialog's contents rather than stacking a second one. Back therefore
 * unwinds one step at a time, natively, with no history handling of ours — from
 * the case study to the archive, and from the archive to `/`. A stacked dialog
 * would have meant a second focus trap, and `Modal` is deliberately the only
 * implementation of that pattern in the codebase.
 *
 * The width is the one thing this passes down: 1200px against the case study's
 * 900px, with the extra width spent on a fourth tile column (`WorkArchive`).
 * ---------------------------------------------------------------------------
 */
export default function WorkIndexModal() {
  return (
    <Modal label="All work" width="wide">
      <ArchiveBody />
    </Modal>
  );
}
