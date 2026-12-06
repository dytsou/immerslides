import type { DeckDefinition } from '../types.js';

export type PlayerHelpProps = {
  deck: DeckDefinition;
  onRestart: () => void;
};
