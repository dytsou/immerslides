import { useI18n } from '../../i18n/context/index.js';

/* The keys the player answers to, each with what it does. */
export function ShortcutList() {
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
