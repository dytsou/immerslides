import { useI18n } from '../../i18n/context/index.js';

export function PrevButton({
  atStart,
  onPrevious,
}: Readonly<{
  atStart: boolean;
  onPrevious: () => void;
}>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button"
      onClick={onPrevious}
      disabled={atStart}
    >
      {t('presenter.previousStep')}
    </button>
  );
}
