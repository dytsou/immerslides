import { Maximize, Minimize, Monitor } from 'lucide-react';

import { useI18n } from '../../i18n/context/index.js';

import { IconButton } from '../IconButton/index.js';
import { RailButton } from './RailButton.js';
import type { PlayerToolbarProps } from './types.js';

/* Fullscreen, the chapter rail, and the presenter window. */
export function ViewControls(props: Readonly<PlayerToolbarProps>) {
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={
          props.fullscreen
            ? t('toolbar.exitFullscreen')
            : t('toolbar.fullscreen')
        }
        onClick={props.onToggleFullscreen}
      >
        {props.fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
      </IconButton>
      <RailButton
        railHidden={props.railHidden ?? false}
        onToggleRail={props.onToggleRail}
      />
      {props.onOpenPresenter && (
        <IconButton
          label={t('toolbar.presenter')}
          onClick={props.onOpenPresenter}
        >
          <Monitor size={20} />
        </IconButton>
      )}
    </>
  );
}
