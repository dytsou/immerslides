import { Grid2X2 } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';

import { HomeLink } from './HomeLink.js';
import type { PlayerToolbarProps } from './types.js';

/* Home, the navigator, and the divider after them. */
export function NavStart(props: Readonly<PlayerToolbarProps>) {
  const { homeHref, menuButton, onOpenNavigator } = props;
  const { t } = useI18n();
  return (
    <>
      {homeHref && <HomeLink href={homeHref} />}
      <button
        type="button"
        className="icon-button"
        aria-label={t('toolbar.navigator')}
        title={t('toolbar.navigator')}
        ref={menuButton}
        onClick={() => onOpenNavigator()}
      >
        <Grid2X2 size={20} />
      </button>
      <div className="control-divider" />
    </>
  );
}
