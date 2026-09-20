/**
 * Closes the modal when navigating somewhere that has no modal of its own.
 *
 * Parallel route slots keep their last active state across a soft navigation,
 * so without a catch-all the modal would stay on screen after a click through
 * to, say, the About section — the slot has nothing to match, and its previous
 * content simply remains. Matching the slot to a route that returns null is how
 * the docs describe closing it, and it is the only reason this file exists.
 *
 * `[...catchAll]` matches one or more segments, so `/` (zero segments) still
 * falls to `default.tsx`. Both files are needed.
 */
export default function ModalCatchAll() {
  return null;
}
