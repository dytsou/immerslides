import { X } from 'lucide-react';
import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { useI18n } from '../i18n/context.js';
import { IconButton } from './IconButton.js';

type ModalProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
};

/* Shows the dialog as a modal while it is mounted, and closes it when it unmounts. */
function useModalDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return ref;
}

/* The click-away area behind the dialog. */
function ModalBackdrop({ onClose }: { onClose: () => void }) {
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

export function Modal(props: Readonly<ModalProps>) {
  const { title, children, onClose, className = '' } = props;
  const { t } = useI18n();
  const ref = useModalDialog();
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={`presentation-modal modal ${className}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <ModalBackdrop onClose={onClose} />
      <header>
        <h2>{title}</h2>
        <IconButton label={t('modal.close')} onClick={onClose}>
          <X size={23} />
        </IconButton>
      </header>
      {children}
    </dialog>
  );
}
