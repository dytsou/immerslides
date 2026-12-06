import type { StepDescriptionProps } from './types.js';
import { useCheckedStep } from './useCheckedStep.js';

export function StepDescription(props: Readonly<StepDescriptionProps>) {
  const { title, children, step, count } = props;
  useCheckedStep(step, count);
  return (
    <aside
      className="immerslides-step-explanation"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="immerslides-label">
        {String(step + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
      </span>
      <div className="immerslides-step-copy" key={step}>
        <h2>{title}</h2>
        {children && <div className="immerslides-step-detail">{children}</div>}
      </div>
    </aside>
  );
}

export type { StepDescriptionProps } from './types.js';
