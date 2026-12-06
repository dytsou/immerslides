import { usePlayback } from '../context/index.js';
import { useReducedMotion } from '../useReducedMotion.js';
import { stageScale } from './helpers.js';
import { StageLayers } from './StageLayers.js';
import { useStageSize } from './useStageSize.js';
import { useStageTransition } from './useStageTransition.js';
import { useStageView } from './useStageView.js';

export function PresentationStage() {
  const runtime = usePlayback();
  const { deck, state } = runtime;
  const reduced = useReducedMotion();
  const { frame, size } = useStageSize();
  const [view, setView] = useStageView(runtime);
  const { root, captured } = useStageTransition(deck, view, setView, reduced);
  return (
    <div className="frame projection-frame" ref={frame}>
      <StageLayers
        runtime={runtime}
        size={size}
        view={view}
        reduced={reduced}
        root={root}
        captured={captured}
      />
      {size && deck.Overlay && (
        <deck.Overlay
          {...runtime}
          viewport={size}
          scale={stageScale(deck, size, state.slideId)}
        />
      )}
    </div>
  );
}
