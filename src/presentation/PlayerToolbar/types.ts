import type { RefObject } from 'react';
import type { NavigatorFilter, PlaybackRuntime } from '../types.js';

export type PlayerToolbarProps = {
  runtime: PlaybackRuntime;
  homeHref?: string;
  visible: boolean;
  fullscreen: boolean;
  menuButton: RefObject<HTMLButtonElement | null>;
  helpButton: RefObject<HTMLButtonElement | null>;
  pageInput: RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onOpenNavigator: (filter?: NavigatorFilter) => void;
  onOpenHelp: () => void;
  onToggleFullscreen: () => void;
  /** Omit to remove the presenter button. */
  onOpenPresenter?: () => void;
  railHidden?: boolean;
  /** Omit to remove the chapter rail button. */
  onToggleRail?: () => void;
};
