import { getNavigationAction } from '../keyboard.js';
import type { NavigatorView } from '../types.js';
import type { PlayerKeys } from './types.js';

export function readRailHidden(key: string) {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

/* The navigator view the viewer chose last, kept in this browser. */
export function readNavigatorView(): NavigatorView {
  try {
    return localStorage.getItem('immerslides:navigator:view') === 'thumbnails'
      ? 'thumbnails'
      : 'outline';
  } catch {
    return 'outline';
  }
}

/* Keys the player leaves alone: Escape, modifier shortcuts, an open dialog, and typing in a field. */
export function isIgnoredKey(event: KeyboardEvent, open: boolean) {
  if (event.key === 'Escape') return true;
  if (
    open ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.repeat ||
    event.defaultPrevented
  )
    return true;
  const target = event.target as HTMLElement;
  return Boolean(
    target.closest(
      'input,textarea,select,[contenteditable]:not([contenteditable="false"])',
    ) ||
      (event.key === ' ' && target.closest('button,a')),
  );
}

/* The letter shortcuts: F, P, O, and ?. */
export function runShortcut(event: KeyboardEvent, keys: PlayerKeys) {
  const key = event.key.toLowerCase();
  if (key === 'f') {
    event.preventDefault();
    void keys.toggleFullscreen();
  }
  if (key === 'p' && keys.presenterEnabled) {
    event.preventDefault();
    keys.openPresenter();
  }
  if (key === 'o') {
    event.preventDefault();
    keys.menuButton.current?.focus();
    keys.openNavigator();
  }
  if (event.key === '?') {
    event.preventDefault();
    keys.helpButton.current?.focus();
    keys.setHelp(true);
  }
}

export function handleKey(event: KeyboardEvent, keys: PlayerKeys) {
  if (isIgnoredKey(event, keys.open)) return;
  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    keys.pageInput.current!.focus();
    keys.pageInput.current!.value = event.key;
    return;
  }
  const action = getNavigationAction(event.key, keys.actions);
  if (action) {
    event.preventDefault();
    action();
  }
  runShortcut(event, keys);
}
