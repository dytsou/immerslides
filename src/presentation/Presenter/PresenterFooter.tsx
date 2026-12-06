import { useI18n } from '../../i18n/context/index.js';
import type { DeckDefinition, PresentationActions } from '../types.js';
import { StepButtons } from './StepButtons.js';
import type { PlaybackState } from './types.js';

export function PresenterFooter({
  deck,
  index,
  state,
  finished,
  actions,
}: Readonly<{
  deck: DeckDefinition;
  index: number;
  state: PlaybackState;
  finished: boolean;
  actions: PresentationActions;
}>) {
  const { t } = useI18n();
  return (
    <footer className="presenter-navigation">
      <span>{t('presenter.audienceNote')}</span>
      <StepButtons
        index={index}
        total={deck.slides.length}
        state={state}
        finished={finished}
        actions={actions}
      />
    </footer>
  );
}
