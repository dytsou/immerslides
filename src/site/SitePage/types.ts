import type { RefObject } from 'react';
import type { Locale } from '../../i18n/messages.js';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
} from '../../presentation/types.js';
import type { Layout, View, Viewport } from '../model.js';
import type { TrackSegment } from '../track.js';

export type SitePageProps = {
  deck: DeckDefinition;
  index: number;
  slug: string;
  viewport: Viewport;
  reduced: boolean;
  segment: TrackSegment | null;
  view: View;
  actions: PresentationActions;
  onLayout: (index: number, layout: Layout) => void;
  sections: RefObject<(HTMLElement | null)[]>;
  minScale: number;
  /** Column mode: the page's stage height comes from the track, not from this measurement. */
  column: boolean;
};

export type FitOptions = {
  minScale: number;
  reduced: boolean;
  deckSize: DeckDefinition['size'];
};

export type LayoutInput = FitOptions & {
  index: number;
  viewport: Viewport;
  column: boolean;
  onLayout: SitePageProps['onLayout'];
};

export type PageSectionProps = SitePageProps & {
  slide: SlideDefinition;
  locale: Locale;
  stage: RefObject<HTMLDivElement | null>;
  canvas: RefObject<HTMLDivElement | null>;
};
