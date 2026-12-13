import type { Locale } from '../../i18n/messages.js';
import type { SlideRoutes } from '../../presentation/routing.js';
import type {
  DeckDefinition,
  PresentationActions,
} from '../../presentation/types.js';

import type { Anchor, Layout, View, Viewport } from '../model.js';

import type { Track } from '../track.js';

export type SiteProps = {
  deck: DeckDefinition;
  /** Presentation entry that receives the current `#/slug?step=` fragment. */
  presentationHref?: string;
  /** Interface and content language. Defaults to the nearest provider, then `zh-Hant`. */
  locale?: Locale;
  /** The smallest scale a page is drawn at, 0.5 by default. Lower it (for example to 0.1) to fit the
   *  whole slide on a narrow screen. Text gets smaller, and the layout stays the same as on desktop. */
  minScale?: number;
  /** The motion layout. Defaults to the system's reduced-motion setting. `reduced` gives the static
   *  reading layout on any screen: each page shows its final state at its own height. */
  motion?: 'animated' | 'reduced';
};

export type Ref<T> = { current: T };

/* Mutable holders that the hooks share. They are not React state, so writing them never re-renders. */
export type SiteRefs = {
  root: Ref<HTMLDivElement | null>;
  probe: Ref<HTMLDivElement | null>;
  trackElement: Ref<HTMLDivElement | null>;
  columnElement: Ref<HTMLDivElement | null>;
  sections: Ref<(HTMLElement | null)[]>;
  written: Ref<string[]>;
  anchor: Ref<Anchor | null>;
  started: Ref<boolean>;
  shown: Ref<number>;
};

export type LatestState = {
  track: Track | null;
  reduced: boolean;
  views: readonly View[];
  layouts: readonly (Layout | null)[];
  viewport: Viewport | null;
};

export type Latest = Ref<LatestState>;

export type PageFrame = {
  reduced: boolean;
  track: Track | null;
  viewport: Viewport;
  layouts: readonly (Layout | null)[];
  y: number;
};

/* Writes the page's scroll variables when they change, and returns the page's view. */
export type TrackPageArgs = {
  section: HTMLElement;
  index: number;
  track: Track;
  layouts: readonly (Layout | null)[];
  y: number;
  written: Ref<string[]>;
};

export type EntryArgs = {
  refs: SiteRefs;
  layouts: readonly (Layout | null)[];
  measured: boolean;
  track: Track | null;
  reduced: boolean;
  pageTop: (index: number, step: number) => number;
  scrollToHash: (hash: string) => void;
  update: () => void;
  setReady: (ready: boolean) => void;
};

export type GoTo = (target: number, step: number) => void;

/* Everything the site page renders from: the layout, the views, the actions, and the refs. */
export type SiteState = {
  deck: DeckDefinition;
  routes: SlideRoutes;
  reduced: boolean;
  refs: SiteRefs;
  minScale: number;
  viewport: Viewport | null;
  layouts: readonly (Layout | null)[];
  measured: boolean;
  track: Track | null;
  onLayout: (index: number, layout: Layout) => void;
  views: readonly View[];
  ready: boolean;
  actions: PresentationActions[];
};

export type FrameProps = { site: SiteState; presentationHref?: string };
