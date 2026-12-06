import { label } from './helpers.js';
import type { SiteStoryProps } from './types.js';
import { useStoryState } from './useStoryState.js';

export function SiteStory({ steps, step, children }: Readonly<SiteStoryProps>) {
  const { motion, entries } = useStoryState(steps);
  return motion ? (
    <div className="immersite-story" data-step={step}>
      {children}
      {motion === 'reduced' && (
        <ol className="immersite-story-steps">
          {entries.map(({ key, entry }, index) => (
            <li key={key} aria-current={index === step ? 'step' : undefined}>
              <span className="immerslides-label">
                {label(index + 1)} / {label(steps.length)}
              </span>
              <h2>{entry.title}</h2>
              {entry.detail && (
                <div className="immerslides-step-detail">{entry.detail}</div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  ) : (
    children
  );
}

export type { SiteStoryProps } from './types.js';
