import { I18nProvider } from '../../i18n/context/index.js';
import { PlaybackProvider } from '../context/index.js';
import { PlayerView } from './PlayerView.js';
import type { PlayerProps } from './types.js';

export function Player(props: PlayerProps) {
  const { deck, fresh = false, cue, homeHref, locale } = props;
  const Provider = deck.Provider;
  return (
    <I18nProvider locale={locale}>
      <PlaybackProvider key={deck.id} deck={deck} fresh={fresh} cue={cue}>
        {Provider ? (
          <Provider fresh={fresh}>
            <PlayerView homeHref={homeHref} />
          </Provider>
        ) : (
          <PlayerView homeHref={homeHref} />
        )}
      </PlaybackProvider>
    </I18nProvider>
  );
}
