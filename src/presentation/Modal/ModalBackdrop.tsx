/* The click-away area behind the dialog. */
export function ModalBackdrop({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      className="presentation-modal-backdrop"
      tabIndex={-1}
      aria-hidden="true"
      onClick={onClose}
    />
  );
}
