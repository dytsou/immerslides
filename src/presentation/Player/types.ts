import type { RefObject } from 'react';
import type { useI18n } from '../../i18n/context/index.js';
import type { Locale } from '../../i18n/messages.js';
import type { usePlayback } from '../context/index.js';
import type {
  DeckDefinition,
  NavigatorFilter,
  PlayerCue,
  PresentationActions,
} from '../types.js';

export type PlayerProps = Readonly<{
  deck: DeckDefinition;
  fresh?: boolean;
  /** Shows this slide and step, and nothing else: the player does not move by itself, and does not
   *  read or write the URL or the saved progress. Give it a new cue to move it. Leave it out for a
   *  player that the viewer moves. */
  cue?: PlayerCue;
  homeHref?: string;
  /** Interface language. Defaults to the nearest provider, then `zh-Hant`. */
  locale?: Locale;
}>;

export type Runtime = ReturnType<typeof usePlayback>;

export type Translate = ReturnType<typeof useI18n>['t'];

export type PlayerKeys = {
  actions: PresentationActions;
  open: boolean;
  presenterEnabled: boolean;
  openPresenter: () => void;
  openNavigator: (filter?: NavigatorFilter) => void;
  toggleFullscreen: () => Promise<void>;
  setHelp: (open: boolean) => void;
  pageInput: RefObject<HTMLInputElement | null>;
  menuButton: RefObject<HTMLButtonElement | null>;
  helpButton: RefObject<HTMLButtonElement | null>;
};
