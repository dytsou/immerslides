import type { SlideDefinition } from '../../presentation/types.js';

export type JumpProps = Readonly<{
  slides: readonly SlideDefinition[];
  value: string;
  onPick: (slide: SlideDefinition) => void;
}>;
