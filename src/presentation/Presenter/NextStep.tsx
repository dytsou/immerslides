import { ArrowRight } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';
import type { StepProps } from './types.js';

export function NextStep({ finished, actions }: Readonly<StepProps>) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="presenter-button presenter-primary"
      onClick={actions.next}
      disabled={finished}
    >
      {t('presenter.nextStep')}
      <ArrowRight size={19} />
    </button>
  );
}
