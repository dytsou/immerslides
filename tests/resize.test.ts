import { describe, expect, it, vi } from 'vitest';
import { observeResize } from '../src/resize';

type Observed = {
  callback: () => void;
  targets: Element[];
  disconnected: boolean;
};

/* The frame clock of another window. */
function fakeFrames() {
  const pending = new Map<number, () => void>();
  let next = 1;
  return {
    requestAnimationFrame: vi.fn((callback: () => void) => {
      pending.set(next, callback);
      return next++;
    }),
    cancelAnimationFrame: vi.fn((id: number) => pending.delete(id)),
    run() {
      const callbacks = [...pending.values()];
      pending.clear();
      for (const callback of callbacks) callback();
    },
  };
}

/* Another window, as the presenter popup is, with its own ResizeObserver and frames. The test runs
   without a DOM, so reaching for this window's ResizeObserver or frames would throw. */
function otherWindow() {
  const observers: Observed[] = [];
  class ResizeObserver {
    readonly observed: Observed;
    constructor(callback: () => void) {
      this.observed = { callback, targets: [], disconnected: false };
      observers.push(this.observed);
    }
    observe(target: Element) {
      this.observed.targets.push(target);
    }
    disconnect() {
      this.observed.disconnected = true;
    }
  }
  const frames = fakeFrames();
  const view = { ResizeObserver, ...frames };
  const element = {
    ownerDocument: { defaultView: view },
  } as unknown as Element;
  return { observers, frames, element };
}

describe('observeResize', () => {
  it("measures at once, then in the next frame of the elements' own window", () => {
    const other = otherWindow();
    const measure = vi.fn();
    observeResize([other.element], measure);
    expect(measure).toHaveBeenCalledTimes(1);
    expect(other.observers.map((observer) => observer.targets)).toEqual([
      [other.element],
    ]);
    other.observers[0].callback();
    expect(measure).toHaveBeenCalledTimes(1);
    other.frames.run();
    expect(measure).toHaveBeenCalledTimes(2);
  });

  it('measures once for several resizes before the frame', () => {
    const other = otherWindow();
    const measure = vi.fn();
    observeResize([other.element], measure);
    other.observers[0].callback();
    other.observers[0].callback();
    other.frames.run();
    expect(measure).toHaveBeenCalledTimes(2);
  });

  it('stops watching and drops a measure still waiting for its frame', () => {
    const other = otherWindow();
    const measure = vi.fn();
    const stop = observeResize([other.element], measure);
    other.observers[0].callback();
    stop();
    expect(other.observers[0].disconnected).toBe(true);
    other.frames.run();
    expect(measure).toHaveBeenCalledTimes(1);
  });
});
