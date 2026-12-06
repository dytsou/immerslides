import { Avatar } from './Avatar.js';
import { classes } from './helpers.js';

export function IncomingRow({
  text,
  first,
}: Readonly<{ text: string; first: boolean }>) {
  return (
    <div
      className={classes(
        'line-row',
        'is-in',
        'kit-appear',
        first && 'is-first',
      )}
    >
      <span className="line-avatar" aria-hidden="true">
        {first && <Avatar />}
      </span>
      <div className="line-msg">
        {first && <span className="line-name">同事</span>}
        <p className="line-bubble">{text}</p>
      </div>
    </div>
  );
}
