import { ArrowLeft } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { StepProps } from './types.js';

export function PreviousStep({ index, state, actions }: Readonly<StepProps>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button"
      onClick={actions.previous}
      disabled={index === 0 && state.step === 0}
    >
      <ArrowLeft size={19} />
      {t('presenter.previousStep')}
    </button>
  );
}
