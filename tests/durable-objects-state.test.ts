import { describe, expect, it } from 'vitest';
import {
  applyRoomChange,
  emptyRoomState,
  parseCue,
} from '../durable-objects/state.js';

describe('parseCue', () => {
  it('accepts a string or numeric slide ID with a whole-number step', () => {
    expect(parseCue({ slideId: 'intro', step: 0 })).toEqual({
      slideId: 'intro',
      step: 0,
    });
    expect(parseCue({ slideId: 7, step: 2 })).toEqual({ slideId: 7, step: 2 });
  });

  it('rejects anything that is not a cue', () => {
    expect(parseCue(null)).toBeNull();
    expect(parseCue('intro')).toBeNull();
    expect(parseCue({ slideId: '', step: 0 })).toBeNull();
    expect(parseCue({ slideId: 'x'.repeat(101), step: 0 })).toBeNull();
    expect(parseCue({ slideId: 'a', step: -1 })).toBeNull();
    expect(parseCue({ slideId: 'a', step: 1.5 })).toBeNull();
    expect(parseCue({ slideId: 'a' })).toBeNull();
    expect(parseCue({ slideId: Number.NaN, step: 0 })).toBeNull();
  });
});

describe('applyRoomChange', () => {
  it('changes only the fields it names', () => {
    const cue = { slideId: 'a', step: 1 };
    const withCue = applyRoomChange(emptyRoomState, { cue });
    expect(withCue).toEqual({ cue, follow: false });
    expect(applyRoomChange(withCue, { follow: true })).toEqual({
      cue,
      follow: true,
    });
  });
});
