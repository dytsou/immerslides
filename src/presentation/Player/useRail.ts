import { useEffect, useState } from 'react';
import type { DeckDefinition } from '../types.js';

import { readRailHidden } from './helpers.js';

export function useRail(deck: DeckDefinition) {
  const railToggle = Boolean(deck.chapterRail?.toggle);
  const railKey = deck.chapterRail?.storageKey ?? 'immerslides-rail-hidden';
  const [railHidden, setRailHidden] = useState(() => readRailHidden(railKey));
  useEffect(() => {
    if (!railToggle) return;
    const root = document.documentElement;
    if (railHidden) root.dataset.rail = 'hidden';
    else delete root.dataset.rail;
    try {
      localStorage.setItem(railKey, railHidden ? '1' : '0');
    } catch {
      /* storage unavailable: keep the choice for this page only */
    }
    return () => {
      delete root.dataset.rail;
    };
  }, [railHidden, railKey, railToggle]);
  return {
    railToggle,
    railHidden,
    toggleRail: () => setRailHidden((hidden) => !hidden),
  };
}
