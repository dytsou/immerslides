import { useI18n } from '../../i18n/context/index.js';
import { NextStep } from './NextStep.js';

import { PreviousStep } from './PreviousStep.js';
import type { StepProps } from './types.js';

export function StepButtons(props: Readonly<StepProps>) {
  const { index, total } = props;
  const { t } = useI18n();
  return (
    <div className="presenter-navigation-actions">
      <PreviousStep {...props} />
      <output
        className="presenter-page-count"
        aria-label={t('presenter.pageNumber')}
        aria-live="off"
      >
        {index + 1} / {total}
      </output>
      <NextStep {...props} />
    </div>
  );
}
