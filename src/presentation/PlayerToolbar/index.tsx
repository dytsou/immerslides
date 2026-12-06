import { PageNumberInput } from '../PageNumberInput/index.js';
import { HelpButton } from './HelpButton.js';
import { NavStart } from './NavStart.js';
import { StepBack } from './StepBack.js';
import { StepForward } from './StepForward.js';
import type { PlayerToolbarProps } from './types.js';
import { ViewControls } from './ViewControls.js';

export function PlayerToolbar(props: Readonly<PlayerToolbarProps>) {
  const { runtime } = props;
  const { deck, index, actions } = runtime;
  return (
    <div
      className={`presentation-controls projection-controls ${props.visible ? 'visible' : ''}`}
      onFocus={props.onFocus}
    >
      <NavStart {...props} />
      <StepBack runtime={runtime} />
      <PageNumberInput
        deck={deck}
        index={index}
        onJump={actions.jump}
        inputRef={props.pageInput}
      />
      <StepForward runtime={runtime} />
      <div className="control-divider" />
      <ViewControls {...props} />
      <HelpButton {...props} />
      {deck.Controls && (
        <deck.Controls {...runtime} openNavigator={props.onOpenNavigator} />
      )}
    </div>
  );
}
