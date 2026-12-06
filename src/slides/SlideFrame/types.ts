import type { ReactNode } from 'react';
import type {
  DeckDefinition,
  PresentationActions,
  SlideDefinition,
} from '../../presentation/types.js';

export type SlideFrameProps = {
  deck: DeckDefinition;
  slide: SlideDefinition;
  /** `image` fills the slide: no rail, heading or footer. */
  layout?: 'content' | 'cover' | 'ending' | 'image';
  /** Set false to hide the heading. Only content pages have one. */
  header?: boolean;
  /** Footer text, or false to hide the footer. */
  footer?: ReactNode | false;
  still?: boolean;
  mode?: 'playback' | 'preview';
  actions?: PresentationActions;
  children: ReactNode;
};
