import type { ComponentType, ReactNode } from 'react';
import type { Locale } from '../i18n/messages.js';

export type SlideId = string | number;
export type SlideDefinition = {
  id: SlideId;
  title: string;
  steps: number;
  slug?: string;
  notes?: string;
};
export type NavigationAction =
  | { type: 'next' | 'previous' | 'nextSlide' | 'previousSlide' | 'restart' }
  | { type: 'jump'; id: SlideId }
  | { type: 'navigate'; target: Pick<PlaybackState, 'slideId' | 'step'> };
export type PlaybackState = {
  schema: 1;
  deckVersion: number;
  slideId: SlideId;
  step: number;
  generation: number;
};
/** Where a controlled player shows: a slide and a step of its deck. See Player's `cue` prop. */
export type PlayerCue = { slideId: SlideId; step: number };
export type PresentationActions = {
  next: () => void;
  previous: () => void;
  nextSlide: () => void;
  previousSlide: () => void;
  jump: (id: SlideId) => void;
  restart: () => void;
};
export type SlideRenderProps = {
  slide: SlideDefinition;
  step: number;
  mode: 'playback' | 'preview';
  still: boolean;
  active: boolean;
  reducedMotion: boolean;
  locale: Locale;
  actions: PresentationActions;
};
/** Animate toward the renderer's authored final layout. Returned animations
 * are canceled after completion or interruption. */
export type TransitionDefinition = {
  name: string;
  /** Optional read-only snapshot of the live incoming layer before React changes
   * its DOM or cancels its animations. Return geometry/styles, not live nodes. */
  capture?: (current: HTMLElement) => unknown;
  /** Opt in to the same before-mutation capture on an in-place step update.
   * The current layer is already at its new authored layout when this runs. */
  animateStep?: (update: {
    current: HTMLElement;
    snapshot: unknown;
  }) => Animation | Animation[];
  animate: (
    layers: {
      incoming: HTMLElement;
      outgoing: HTMLElement;
      snapshot?: unknown;
    },
    direction: -1 | 1,
  ) => Animation | Animation[];
};
export type PlaybackRuntime = {
  deck: DeckDefinition;
  state: PlaybackState;
  slide: SlideDefinition;
  index: number;
  actions: PresentationActions;
};
export type NavigatorView = 'outline' | 'thumbnails';
export type NavigatorFilter = 'all' | 'marked';
export type SlideNavigatorProps = {
  deck: DeckDefinition;
  selectedId: SlideId;
  onSelect: (id: SlideId) => void;
  view: NavigatorView;
  onViewChange: (view: NavigatorView) => void;
  filter: NavigatorFilter;
  onFilterChange: (filter: NavigatorFilter) => void;
  markedSlides?: ReadonlySet<SlideId>;
  onToggleMark?: (id: SlideId) => void;
};
export type PlayerControlsProps = PlaybackRuntime & {
  openNavigator: (filter?: NavigatorFilter) => void;
};
export type StageOverlayProps = PlaybackRuntime & {
  viewport: { width: number; height: number };
  scale: number;
};
/**
 * Localized text for one locale. Keys refer to existing IDs. Slugs and URLs are
 * always derived from the deck's own titles, so translations never change links.
 */
export type DeckTranslation = {
  title?: string;
  description?: string;
  /** Keyed by chapter ID. */
  chapters?: Readonly<Record<string, string>>;
  /** Keyed by slide ID, using `String(id)` for numeric IDs. */
  slides?: Readonly<Record<string, { title?: string; notes?: string }>>;
  handout?: { title?: string; href?: string };
};

export type DeckDefinition = {
  id: string;
  title: string;
  version?: number;
  description?: string;
  size: { width: number; height: number };
  slides: readonly SlideDefinition[];
  previews: readonly { slideId: SlideId; step?: number }[];
  RenderSlide: ComponentType<SlideRenderProps>;
  chapters?: readonly {
    id: string;
    title: string;
    slideId: SlideId;
    slug?: string;
    /** Set false to list the entry without a number. Numbers count only the numbered entries. */
    numbered?: boolean;
  }[];
  /** Set false to remove the built-in presenter: no toolbar button and no `P` shortcut. */
  presenter?: false;
  /** Lets the audience hide the chapter rail from the toolbar. The choice is remembered under `storageKey`. */
  chapterRail?: { toggle?: boolean; storageKey?: string };
  /** Shows the page number in each slide's footer. `site` is the reading view and `slide` is the slide player, and each is set separately for desktop and phone screens (a phone is 700px wide or less). Unset, the reading view hides the number on phones, and the slide player shows it everywhere. */
  pageNumber?: {
    site?: { desktop?: boolean; phone?: boolean };
    slide?: { desktop?: boolean; phone?: boolean };
  };
  handout?: { title: string; href: string };
  /** Translations of the authored text. The source text is the fallback. */
  translations?: Readonly<Partial<Record<Locale, DeckTranslation>>>;
  transition?: TransitionDefinition | false;
  /** Set for decks whose page poses should land immediately and animate only on manual steps. */
  freezeEntranceOnNavigation?: boolean;
  reserveWidth?: (
    slide: SlideDefinition,
    viewport: { width: number; height: number },
  ) => number;
  Overlay?: ComponentType<StageOverlayProps>;
  Provider?: ComponentType<{ children: ReactNode; fresh: boolean }>;
  Controls?: ComponentType<PlayerControlsProps>;
  Navigator?: ComponentType<SlideNavigatorProps>;
  Help?: ComponentType;
};
