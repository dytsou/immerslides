import { useEffect, useRef } from 'react';

import type { usePresenterConsole } from '../usePresenterConsole.js';
import type { PresenterConsoleProps } from './types.js';

/* Reports each cue change to the owner, through the newest callback. */
export function useCueReport(
  onCueChange: PresenterConsoleProps['onCueChange'],
  cue: ReturnType<typeof usePresenterConsole>['cue'],
) {
  const report = useRef(onCueChange);
  report.current = onCueChange;
  useEffect(() => {
    report.current?.(cue);
  }, [cue]);
}
