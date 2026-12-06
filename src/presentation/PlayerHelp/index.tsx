import { useI18n } from '../../i18n/context/index.js';
import { HandoutLink } from './HandoutLink.js';
import { ShortcutList } from './ShortcutList.js';
import type { PlayerHelpProps } from './types.js';

export function PlayerHelp({ deck, onRestart }: Readonly<PlayerHelpProps>) {
  const { t } = useI18n();
  return (
    <>
      <ShortcutList />
      <p className="help-copy">{t('help.copy')}</p>
      {deck.Help && <deck.Help />}
      {deck.handout && <HandoutLink handout={deck.handout} />}
      <button type="button" className="restart-button" onClick={onRestart}>
        {t('help.startOver')}
      </button>
    </>
  );
}
