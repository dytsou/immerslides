import { createContext } from 'react';

import type { SlideMarkState } from './types.js';

export const SlideMarksContext = createContext<SlideMarkState | null>(null);
