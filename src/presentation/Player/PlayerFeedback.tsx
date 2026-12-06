import { useI18n } from '../../i18n/context/index.js';

export function PlayerFeedback({
  message,
  onDismiss,
}: Readonly<{
  message: string;
  onDismiss: () => void;
}>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="player-feedback"
      aria-label={t('feedback.dismiss')}
      onClick={onDismiss}
    >
      <output>{message}</output>
    </button>
  );
}
