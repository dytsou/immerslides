import { useI18n } from '../../i18n/context/index.js';
import { JumpSelect } from '../JumpSelect/index.js';
import { NextButton } from './NextButton.js';
import { PrevButton } from './PrevButton.js';
import type { NavigationProps } from './types.js';

/* Bottom bar: the link status, previous and next, the jump picker, and the page count. */
export function ConsoleNavigation(props: NavigationProps) {
  const { linked, slides, slide, index } = props;
  const { t } = useI18n();
  return (
    <footer className="presenter-navigation">
      <output>{linked ? t('console.linked') : t('console.notLinked')}</output>
      <div className="presenter-navigation-actions">
        <PrevButton atStart={props.atStart} onPrevious={props.onPrevious} />
        <JumpSelect
          slides={slides}
          value={String(slide.id)}
          onPick={props.onJump}
        />
        <output className="presenter-page-count" aria-live="off">
          {index + 1} / {slides.length}
        </output>
        <NextButton finished={props.finished} onNext={props.onNext} />
      </div>
    </footer>
  );
}
