import type { DeckDefinition, Locale, SlideId } from 'immerslides';

import type { ChapterFlags } from '../../flagship/chapters.js';
import type { ChapterLabels } from './labels.js';

export type ChapterSwitchesProps = {
  deck: DeckDefinition;
  /** The console's API, e.g. `/talk/admin`. */
  api: string;
  /** The channel the audience pages listen on: the same name as PresenterSync uses. */
  channel: string;
  /** The slide the presenter is on, to warn when the audience cannot see it. */
  slideId?: SlideId;
  /** The interface language of the switches. Defaults to zh-Hant. */
  locale?: Locale;
};

export type Busy = ReadonlySet<string>;

/* What the console needs to change the flags: the server, the current flags, and the setters. */
export type ConsoleActions = {
  api: string;
  flags: ChapterFlags | null;
  setFlags: (flags: ChapterFlags | null) => void;
  setFollow: (follow: boolean) => void;
  setBusy: (update: (current: Busy) => Busy) => void;
  setMessage: (message: string) => void;
  announce: (flags: ChapterFlags) => void;
};

/* Reads the flags, the follow switch, and whether this session may manage them. */
export type LoadArgs = {
  api: string;
  setFlags: (flags: ChapterFlags | null) => void;
  setFollow: (follow: boolean | null) => void;
  setCanManage: (canManage: boolean) => void;
  setMessage: (message: string) => void;
};

export type ItemsProps = {
  deck: DeckDefinition;
  flags: ChapterFlags | null;
  ready: boolean;
  busy: Busy;
  onSet: (id: string, shown: boolean) => void;
  labels: ChapterLabels;
};

/* The heading, the warning for a hidden chapter, and the chapter switches. */
export type PanelProps = {
  deck: DeckDefinition;
  slideId: SlideId | undefined;
  flags: ChapterFlags | null;
  busy: Busy;
  setSome: (ids: string[], shown: boolean) => void;
  labels: ChapterLabels;
};
