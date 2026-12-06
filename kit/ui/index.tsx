import type { CSSProperties, ReactNode } from 'react';
import { join } from './helpers.js';
import type { Tone } from './types.js';
import { useRollView } from './useRollView.js';

export function Flow({
  vertical = false,
  children,
}: Readonly<{
  vertical?: boolean;
  children: ReactNode;
}>) {
  return (
    <div className={join('kit-flow', vertical && 'is-vertical')}>
      {children}
    </div>
  );
}
export function Arrow({ children = '→' }: Readonly<{ children?: ReactNode }>) {
  return (
    <span className={'kit-arrow'} data-role="arrow" aria-hidden="true">
      {children}
    </span>
  );
}
export function Node({
  title,
  sub,
  tone = 'plain',
  className,
}: Readonly<{
  title: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  className?: string;
}>) {
  return (
    <div
      className={join(
        'kit-node',
        tone !== 'plain' && `kit-tone-${tone}`,
        className,
      )}
    >
      <b>{title}</b>
      {sub !== undefined && <span>{sub}</span>}
    </div>
  );
}
export function Card({
  title,
  tone = 'plain',
  className,
  children,
}: Readonly<{
  title?: ReactNode;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}>) {
  return (
    <div
      className={join(
        'kit-card',
        tone !== 'plain' && `kit-tone-${tone}`,
        className,
      )}
    >
      {title !== undefined && <h3>{title}</h3>}
      {children}
    </div>
  );
}
export function Tag({ children }: Readonly<{ children: ReactNode }>) {
  return <span className={'kit-tag'}>{children}</span>;
}
export function Caption({ children }: Readonly<{ children: ReactNode }>) {
  return <p className={'kit-caption'}>{children}</p>;
}
/** External link that keeps the surrounding text color. Clicks open a new tab
 *  and do not reach the player, so they never advance the slide. */
export function Ext({
  href,
  children,
}: Readonly<{ href: string; children: ReactNode }>) {
  return (
    <a
      className={'kit-link'}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {children}
    </a>
  );
}
export function Roll(
  props: Readonly<{ rollKey: number; children: ReactNode }>,
) {
  const { rollKey, children } = props;
  const view = useRollView(rollKey, children);
  return (
    <div className={'kit-roll'} style={{ '--dir': view.dir } as CSSProperties}>
      {view.out && (
        <div className="roll-out roll-stack" inert>
          {view.out.node}
        </div>
      )}
      <div key={view.key} className="roll-in roll-stack">
        {children}
      </div>
    </div>
  );
}

export { dim, Reveal } from './helpers.js';
export type { Tone } from './types.js';
