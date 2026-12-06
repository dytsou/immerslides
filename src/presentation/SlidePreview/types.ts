import type { DeckDefinition, SlideId } from '../types.js';

export type SlidePreviewProps = {
  deck: DeckDefinition;
  slideId: SlideId;
  step?: number;
};
