import { classes } from './helpers.js';

export function OutgoingRow({
  text,
  first,
}: Readonly<{ text: string; first: boolean }>) {
  return (
    <div
      className={classes(
        'line-row',
        'is-out',
        'kit-appear',
        first && 'is-first',
      )}
    >
      <span className="line-read">已讀 1</span>
      <p className="line-bubble">{text}</p>
    </div>
  );
}
