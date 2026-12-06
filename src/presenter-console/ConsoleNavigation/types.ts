import type { SlideDefinition } from '../../presentation/types.js';

export type NavigationProps = Readonly<{
  linked: boolean;
  slides: readonly SlideDefinition[];
  slide: SlideDefinition;
  index: number;
  atStart: boolean;
  finished: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onJump: (slide: SlideDefinition) => void;
}>;
