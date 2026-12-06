import { StepDescription } from '../../walkthrough/StepDescription/index.js';
import { TimelineList } from './TimelineList.js';
import type { TimelineProps } from './types.js';
import { useTimelineFocus } from './useTimelineFocus.js';

export function Timeline({
  items,
  steps,
  step = 0,
  still = false,
}: TimelineProps) {
  const focus = useTimelineFocus(items, steps, step);
  return focus ? (
    <div
      className="immerslides-walkthrough immerslides-flow-walkthrough"
      data-step={step}
      data-still={still || undefined}
    >
      <div>
        <TimelineList items={items} focus={focus} />
      </div>
      <StepDescription title={focus.title} step={step} count={steps!.length}>
        {focus.detail}
      </StepDescription>
    </div>
  ) : (
    <TimelineList items={items} focus={focus} />
  );
}

export type { TimelineItem, TimelineProps, TimelineStep } from './types.js';
