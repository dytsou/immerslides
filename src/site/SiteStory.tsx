import { type ReactNode, useContext } from 'react';
import { SiteContext } from './context.js';

export type SiteStoryProps = {
  steps: readonly { title: string; detail?: ReactNode }[];
  step: number;
  children: ReactNode;
};

const label = (value: number) => String(value).padStart(2, '0');

function keyedSteps<T extends { title: string }>(steps: readonly T[]) {
  const occurrences = new Map<string, number>();
  return steps.map((entry) => {
    const occurrence = occurrences.get(entry.title) ?? 0;
    occurrences.set(entry.title, occurrence + 1);
    return { key: `${occurrence}:${entry.title}`, entry };
  });
}

export function SiteStory({ steps, step, children }: Readonly<SiteStoryProps>) {
  const motion = useContext(SiteContext);
  if (!motion) return children;
  const entries = keyedSteps(steps);
  return (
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
  );
}
