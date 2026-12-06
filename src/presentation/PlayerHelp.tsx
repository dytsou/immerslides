import { ExternalLink } from 'lucide-react';
import { useI18n } from '../i18n/context.js';
import type { DeckDefinition } from './types.js';

type PlayerHelpProps = {
  deck: DeckDefinition;
  onRestart: () => void;
};

/* The keys the player answers to, each with what it does. */
function ShortcutList() {
  const { t } = useI18n();
  return (
    <div className="shortcut-list">
      {[
        ['→ / Space', t('help.nextDescription')],
        ['←', t('help.previousDescription')],
        ['Page Up / Page Down', t('help.pageDescription')],
        [t('help.digitsKey'), t('help.digitsDescription')],
        ['O', t('help.navigatorDescription')],
        ['F', t('help.fullscreenDescription')],
        ['P', t('help.presenterDescription')],
        ['Esc', t('help.escapeDescription')],
        ['?', t('help.helpDescription')],
      ].map(([key, label]) => (
        <div key={key}>
          <kbd>{key}</kbd>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* The handout link that a deck provides, which opens in a new tab. */
function HandoutLink({
  handout,
}: {
  handout: NonNullable<DeckDefinition['handout']>;
}) {
  return (
    <a
      className="handout-link"
      href={handout.href}
      target="_blank"
      rel="noreferrer"
    >
      {handout.title}
      <ExternalLink size={16} />
    </a>
  );
}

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
