import type {
  DeckDefinition,
  StageOverlayProps,
} from '../../presentation/types.js';

export type Chapter = NonNullable<DeckDefinition['chapters']>[number];

export type Jump = StageOverlayProps['actions']['jump'];
