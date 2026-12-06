import { useLayoutEffect, useRef } from 'react';

/* Shows the dialog as a modal while it is mounted, and closes it when it unmounts. */
export function useModalDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return ref;
}
