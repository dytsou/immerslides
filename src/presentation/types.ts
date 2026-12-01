import type { ComponentType, ReactNode } from 'react';
import { isLocale, type Locale } from '../i18n/messages.js';
import { createSlideRoutes } from './routing.js';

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

export function defineDeck<T extends DeckDefinition>(deck: T): T {
  assertDeckId(deck);
  assertUniqueSlides(deck);
  assertStageSize(deck);
  assertSlideSteps(deck);
  assertSlideIds(deck);
  assertDeckVersion(deck);
  assertPreviews(deck);
  const chapterIds = assertChapters(deck);
  assertTranslations(deck, chapterIds);
  createSlideRoutes(deck);
  return deck;
}

function assertDeckId(deck: DeckDefinition): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(deck.id))
    throw new Error('Deck IDs must be URL-safe slugs.');
}

function assertUniqueSlides(deck: DeckDefinition): void {
  if (
    !deck.slides.length ||
    new Set(deck.slides.map((slide) => String(slide.id))).size !==
      deck.slides.length
  )
    throw new Error(`Deck ${deck.id} needs slides with unique IDs.`);
}

function assertStageSize(deck: DeckDefinition): void {
  if (
    !Number.isFinite(deck.size.width) ||
    !Number.isFinite(deck.size.height) ||
    deck.size.width <= 0 ||
    deck.size.height <= 0
  )
    throw new Error(`Deck ${deck.id} needs a positive stage size.`);
}

function assertSlideSteps(deck: DeckDefinition): void {
  for (const slide of deck.slides)
    if (!Number.isInteger(slide.steps) || slide.steps < 1)
      throw new Error(`Slide ${slide.id} needs at least one step.`);
}

function assertSlideIds(deck: DeckDefinition): void {
  for (const slide of deck.slides)
    if (
      typeof slide.id === 'number'
        ? !Number.isFinite(slide.id)
        : typeof slide.id !== 'string' || !slide.id.trim()
    )
      throw new Error('Slide IDs must be nonempty strings or finite numbers.');
}

function assertDeckVersion(deck: DeckDefinition): void {
  if (
    deck.version !== undefined &&
    (!Number.isSafeInteger(deck.version) || deck.version < 1)
  )
    throw new Error('Deck versions must be positive integers.');
}

function assertPreviews(deck: DeckDefinition): void {
  for (const preview of deck.previews) {
    const slide = deck.slides.find((slide) => slide.id === preview.slideId);
    if (
      !slide ||
      (preview.step !== undefined &&
        (!Number.isInteger(preview.step) ||
          preview.step < 0 ||
          preview.step >= slide.steps))
    )
      throw new Error(`Invalid preview in deck ${deck.id}.`);
  }
}

function assertChapters(deck: DeckDefinition): Set<string> {
  let previousChapter = -1;
  const chapterIds = new Set<string>();
  for (const chapter of deck.chapters ?? []) {
    const index = deck.slides.findIndex(
      (slide) => slide.id === chapter.slideId,
    );
    if (!chapter.id || chapterIds.has(chapter.id) || index <= previousChapter)
      throw new Error(
        'Chapters need unique IDs and existing start slides in presentation order.',
      );
    chapterIds.add(chapter.id);
    previousChapter = index;
  }
  return chapterIds;
}

function assertTranslations(
  deck: DeckDefinition,
  chapterIds: ReadonlySet<string>,
): void {
  const slideKeys = new Set(deck.slides.map((slide) => String(slide.id)));
  for (const [locale, translation] of Object.entries(deck.translations ?? {})) {
    if (!isLocale(locale))
      throw new Error(`Deck ${deck.id} has an unsupported locale: ${locale}.`);
    for (const key of Object.keys(translation?.slides ?? {}))
      if (!slideKeys.has(key))
        throw new Error(
          `Translation ${locale} in deck ${deck.id} names unknown slide ${key}.`,
        );
    for (const key of Object.keys(translation?.chapters ?? {}))
      if (!chapterIds.has(key))
        throw new Error(
          `Translation ${locale} in deck ${deck.id} names unknown chapter ${key}.`,
        );
  }
}
