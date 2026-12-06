import type { RefObject } from 'react';
import type {
  SlideDefinition,
  SlideId,
  SlideNavigatorProps,
} from '../types.js';

export type SlideGroup = {
  id: string | null;
  title: string;
  slides: { slide: SlideDefinition; index: number }[];
};

export type Marked = NonNullable<SlideNavigatorProps['markedSlides']>;

export type NavigatorProps = Readonly<SlideNavigatorProps>;

export type NavigatorContext = Pick<
  SlideNavigatorProps,
  | 'deck'
  | 'selectedId'
  | 'view'
  | 'filter'
  | 'markedSlides'
  | 'onSelect'
  | 'onToggleMark'
> & {
  selected: RefObject<HTMLButtonElement | null>;
  markedFilter: RefObject<HTMLButtonElement | null>;
};

export type MarkProps = {
  slide: SlideDefinition;
  index: number;
  marked: Marked;
  filter: NavigatorProps['filter'];
  markedFilter: RefObject<HTMLButtonElement | null>;
  onToggle: (id: SlideId) => void;
};

export type EntryProps = {
  slide: SlideDefinition;
  index: number;
  context: NavigatorContext;
};
