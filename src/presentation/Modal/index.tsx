import { X } from 'lucide-react';
import { useI18n } from '../../i18n/context/index.js';
import { IconButton } from '../IconButton/index.js';
import { ModalBackdrop } from './ModalBackdrop.js';
import type { ModalProps } from './types.js';
import { useModalDialog } from './useModalDialog.js';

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
