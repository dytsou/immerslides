/* Measures now, then again after each resize of the elements, at most once a frame. The elements share
   one document.
   The measure waits for the next frame: a measure that sets state inside the observer's own callback
   changes the layout the observer is still delivering, which the browser reports as a ResizeObserver
   loop error.
   The observer and the frames come from the window that lays the elements out, which for the
   presenter popup's previews is the popup, not this window. An observer from another window keeps
   watching the elements after their window closes, and the browser reports each frame it cannot
   deliver as a loop error. The popup's own observer closes with it. */
export function observeResize(
  elements: readonly Element[],
  measure: () => void,
): () => void {
  const view = elements[0].ownerDocument.defaultView ?? window;
  measure();
  let request = 0;
  const observer = new view.ResizeObserver(() => {
    view.cancelAnimationFrame(request);
    request = view.requestAnimationFrame(measure);
  });
  for (const element of elements) observer.observe(element);
  return () => {
    observer.disconnect();
    view.cancelAnimationFrame(request);
  };
}
