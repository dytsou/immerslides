/* Presenter entry point: the console for the presenter, and the sync component for the audience page.
   Import it only in decks that use a console; the package does not add it to the main entry. */

export { type Cue, type PresenterMessage, stepCue } from './channel.js';
export {
  PresenterConsole,
  type PresenterConsoleProps,
} from './PresenterConsole/index.js';
export { PresenterSync } from './sync.js';
