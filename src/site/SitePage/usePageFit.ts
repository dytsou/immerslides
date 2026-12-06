import { useLayoutEffect, useRef } from 'react';
import { observeResize } from '../../resize.js';
import { layoutPage } from './helpers.js';
import type { SitePageProps } from './types.js';

export function usePageFit(props: SitePageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const { index, viewport, reduced, onLayout, minScale, column } = props;
  const deckSize = props.deck.size;
  useLayoutEffect(() => {
    const element = canvas.current!;
    const measure = () =>
      layoutPage(element, stage, {
        index,
        viewport,
        reduced,
        column,
        onLayout,
        minScale,
        deckSize,
      });
    return observeResize([element], measure);
  }, [deckSize, index, viewport, reduced, onLayout, minScale, column]);
  // Column mode: the stage is exactly as tall as the page's place in the column, the same number the
  // track uses to place the pages below it, so the two can never disagree.
  const columnHeight =
    column && !reduced && props.segment ? props.segment.viewport : null;
  useLayoutEffect(() => {
    if (columnHeight !== null)
      stage.current!.style.height = `${columnHeight}px`;
  }, [columnHeight]);
  return { stage, canvas };
}
