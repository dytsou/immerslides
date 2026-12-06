import { useLayoutEffect } from 'react';
import type { EntryArgs } from './types.js';

/* On the first layout, enters at the URL's page. After a later layout, keeps the reader on the page
 * they were looking at. */
export function useEntryScroll({
  refs,
  layouts,
  measured,
  track,
  reduced,
  pageTop,
  scrollToHash,
  update,
  setReady,
}: EntryArgs) {
  const reducedGeometry = measured ? layouts : null;
  const geometry = reduced ? reducedGeometry : track;
  useLayoutEffect(() => {
    if (!geometry) return;
    if (!refs.started.current) {
      refs.started.current = true;
      scrollToHash(window.location.hash);
      setReady(true);
    } else if (refs.anchor.current) {
      const { index, local, reduced: anchored } = refs.anchor.current;
      const current = reduced || !track;
      window.scrollTo({
        top: pageTop(index, 0) + (anchored === current ? local : 0),
        behavior: 'instant',
      });
    }
    update();
  }, [geometry, reduced, track, pageTop, scrollToHash, update, refs, setReady]);
}
