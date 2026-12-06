import type { ChapterLabels } from './labels.js';
import type { Busy } from './types.js';

/* The follow switch: its title, what it does now, and a track that shows on or off. */
export function FollowToggle({
  follow,
  busy,
  onToggle,
  labels,
}: Readonly<{
  follow: boolean | null;
  busy: Busy;
  onToggle: () => void;
  labels: ChapterLabels;
}>) {
  return (
    <button
      type="button"
      role="switch"
      className="presenter-switch"
      aria-checked={follow === true}
      disabled={follow === null || busy.has('follow')}
      onClick={onToggle}
    >
      <span className="presenter-switch-text">
        <strong>{labels.followTitle}</strong>
        <span>{follow === true ? labels.followOn : labels.followOff}</span>
      </span>
      <span className="presenter-switch-track" aria-hidden="true" />
    </button>
  );
}
