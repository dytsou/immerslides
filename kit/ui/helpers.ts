import type { ReactNode } from 'react';

/* Joins class names, dropping the false and empty ones. The kit's classes are fixed names in kit.css. */
export const join = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(' ');

/** Dims content that a later step has not revealed yet. */
// Returns a class name (or empty), so it can join other classes with join(): join('kit-node', dim(x)).
export const dim = (hidden: boolean): string => (hidden ? 'kit-dim' : '');

/** Renders children only once `show` is true. Use it for reference answers:
 *  they must not exist in the page before their step, not even faded. */
export function Reveal({
  show,
  children,
}: {
  show: boolean;
  children: ReactNode;
}) {
  return show ? children : null;
}
