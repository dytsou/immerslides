export type Viewport = { width: number; height: number };
export type Layout = { scale: number; content: number };
export type View = { step: number; active: boolean; front: boolean };
export type Anchor = { index: number; local: number; reduced: boolean };

export const MIN_SCALE = 0.5;
export const MAX_SCALE = 1.5;

export const sameView = (a: View, b: View) =>
  a.step === b.step && a.active === b.active && a.front === b.front;

export const withHash = (hash: string) => {
  const url = new URL(window.location.href);
  url.hash = hash;
  return url;
};
