import { useCallback, useEffect, useRef, useState } from 'react';

/* The toolbar appears on activity and hides after three idle seconds. */
export function useChrome() {
  const [tools, setTools] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealTools = useCallback(() => {
    setTools(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setTools(false), 3000);
  }, []);
  useEffect(() => {
    const changed = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', changed);
    revealTools();
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [revealTools]);
  return { tools, fullscreen, revealTools };
}
