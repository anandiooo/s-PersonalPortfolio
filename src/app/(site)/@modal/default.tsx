/**
 * Modal slot default — SRS §11.13.
 *
 * Renders nothing when no modal route is matched. This is required for the
 * parallel route to not 404 on pages that don't have a modal open.
 */
export default function ModalDefault() {
  return null;
}
