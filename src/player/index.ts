/* Playback entry point: the player, its navigator and preview, and the hooks and helpers that go with them.
   Everything here is also exported from the main entry; import from here when a file only plays a deck. */

export { usePlayback } from '../presentation/context/index.js';
export { Player } from '../presentation/Player/index.js';
export { cueFromHash, getSlideHref } from '../presentation/routing.js';
export type { SlideMarkState } from '../presentation/SlideMarks/index.js';
export {
  SlideMarkControls,
  SlideMarkNavigator,
  SlideMarksProvider,
  useSlideMarks,
} from '../presentation/SlideMarks/index.js';
export { SlideNavigator } from '../presentation/SlideNavigator/index.js';
export type { SlidePreviewProps } from '../presentation/SlidePreview/index.js';
export { SlidePreview } from '../presentation/SlidePreview/index.js';
export { fadeTransition } from '../presentation/transitions.js';
export type {
  NavigatorFilter,
  NavigatorView,
  PlaybackRuntime,
  PlayerControlsProps,
  PlayerCue,
  SlideNavigatorProps,
} from '../presentation/types.js';
