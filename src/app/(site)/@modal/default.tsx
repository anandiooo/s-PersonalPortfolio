/**
 * Modal slot — the unmatched case.
 *
 * Required, not optional. A parallel route slot with no `default.tsx` renders a
 * 404 when a hard load cannot determine the slot's active state — so without
 * this file, opening `/` in a fresh tab would 404 the whole page. It is the
 * fallback for "no case study is open", which is the normal state of `/`.
 *
 * Server component returning null, which is what keeps the modal's client JS
 * off `/` entirely (R25.1).
 */
export default function ModalDefault() {
  return null;
}
