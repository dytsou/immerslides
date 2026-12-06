import { useI18n } from '../../i18n/context/index.js';

export function NextButton({
  finished,
  onNext,
}: Readonly<{
  finished: boolean;
  onNext: () => void;
}>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button presenter-primary"
      onClick={onNext}
      disabled={finished}
    >
      {t('presenter.nextStep')}
    </button>
  );
}
