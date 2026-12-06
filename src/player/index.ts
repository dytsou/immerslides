/* Playback entry point: the player, its navigator and preview, and the hooks and helpers that go with them.
   Everything here is also exported from the main entry; import from here when a file only plays a deck. */

export { usePlayback } from '../presentation/context.js';
export { Player } from '../presentation/Player.js';
export { cueFromHash, getSlideHref } from '../presentation/routing.js';
export type { SlideMarkState } from '../presentation/SlideMarks.js';
export {
  SlideMarkControls,
  SlideMarkNavigator,
  SlideMarksProvider,
  useSlideMarks,
} from '../presentation/SlideMarks.js';
export { SlideNavigator } from '../presentation/SlideNavigator.js';
export type { SlidePreviewProps } from '../presentation/SlidePreview.js';
export { SlidePreview } from '../presentation/SlidePreview.js';
export { fadeTransition } from '../presentation/transitions.js';
export type {
  NavigatorFilter,
  NavigatorView,
  PlaybackRuntime,
  PlayerControlsProps,
  PlayerCue,
  SlideNavigatorProps,
} from '../presentation/types.js';
