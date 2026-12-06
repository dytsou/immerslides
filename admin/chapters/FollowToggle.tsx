import type { Busy } from './types.js';

export function FollowToggle({
  follow,
  busy,
  onToggle,
}: Readonly<{
  follow: boolean | null;
  busy: Busy;
  onToggle: () => void;
}>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={follow === true}
      disabled={follow === null || busy.has('follow')}
      onClick={onToggle}
    >
      Audience follows the presenter: {follow === true ? 'on' : 'off'}
    </button>
  );
}
