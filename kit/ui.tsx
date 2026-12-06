import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

/* Joins class names, dropping the false and empty ones. The kit's classes are fixed names in kit.css. */
const join = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(' ');

export type Tone = 'blue' | 'green' | 'orange' | 'red' | 'gray' | 'plain';

/** Dims content that a later step has not revealed yet. */
// Returns a class name (or empty), so it can join other classes with join(): join('kit-node', dim(x)).
export const dim = (hidden: boolean): string => (hidden ? 'kit-dim' : '');

export function Flow({
  vertical = false,
  children,
}: {
  vertical?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={join('kit-flow', vertical && 'is-vertical')}>
      {children}
    </div>
  );
}

export function Arrow({ children = '→' }: { children?: ReactNode }) {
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
}: {
  title: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const classes = join(
    'kit-node',
    tone !== 'plain' && `kit-tone-${tone}`,
    className,
  );
  return (
    <div className={classes}>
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
}: {
  title?: ReactNode;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  const classes = join(
    'kit-card',
    tone !== 'plain' && `kit-tone-${tone}`,
    className,
  );
  return (
    <div className={classes}>
      {title !== undefined && <h3>{title}</h3>}
      {children}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className={'kit-tag'}>{children}</span>;
}

export function Caption({ children }: { children: ReactNode }) {
  return <p className={'kit-caption'}>{children}</p>;
}

/** External link that keeps the surrounding text color. Clicks open a new tab
 *  and do not reach the player, so they never advance the slide. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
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

/** Shows `children`; when `rollKey` changes, the old content scrolls out and the new
 *  content scrolls in. Going forward rolls up, going back rolls down. Use it for text
 *  that is replaced on each click. */
type RollView = {
  key: number;
  dir: 1 | -1;
  out: { node: ReactNode } | null;
};

/* Which way the content rolls, and the content that is rolling out. */
function useRollView(rollKey: number, children: ReactNode) {
  const [view, setView] = useState<RollView>({
    key: rollKey,
    dir: 1,
    out: null,
  });
  // The content from the last committed render is what scrolls out.
  const latest = useRef<ReactNode>(children);
  useEffect(() => {
    latest.current = children;
  });
  if (view.key !== rollKey) {
    setView({
      key: rollKey,
      dir: rollKey > view.key ? 1 : -1,
      out: { node: latest.current },
    });
  }
  useEffect(() => {
    if (!view.out) return;
    const t = window.setTimeout(
      () => setView((v) => ({ ...v, out: null })),
      650,
    );
    return () => window.clearTimeout(t);
  }, [view.out]);
  return view;
}

export function Roll(props: { rollKey: number; children: ReactNode }) {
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
