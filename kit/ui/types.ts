import type { ReactNode } from 'react';

export type Tone = 'blue' | 'green' | 'orange' | 'red' | 'gray' | 'plain';

/** Shows `children`; when `rollKey` changes, the old content scrolls out and the new
 *  content scrolls in. Going forward rolls up, going back rolls down. Use it for text
 *  that is replaced on each click. */
export type RollView = {
  key: number;
  dir: 1 | -1;
  out: { node: ReactNode } | null;
};
