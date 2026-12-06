import type { RefObject } from 'react';
import type { DeckDefinition, PresentationActions } from '../types.js';

export type PageNumberInputProps = {
  deck: DeckDefinition;
  index: number;
  onJump: PresentationActions['jump'];
  inputRef: RefObject<HTMLInputElement | null>;
};

export type PageFieldProps = {
  deck: DeckDefinition;
  index: number;
  inputRef: RefObject<HTMLInputElement | null>;
};
