import { useEffect, useState } from 'react';

import type { NavigatorView } from '../types.js';

import { readNavigatorView } from './helpers.js';

export function useNavigatorView() {
  const [menuView, setMenuView] = useState<NavigatorView>(readNavigatorView);
  useEffect(() => {
    try {
      localStorage.setItem('immerslides:navigator:view', menuView);
    } catch {}
  }, [menuView]);
  return [menuView, setMenuView] as const;
}
