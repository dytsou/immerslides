/* A step needs a positive count and an in-range integer position. */
export function checkStep(step: number, count: number) {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    !Number.isInteger(step) ||
    step < 0 ||
    step >= count
  )
    throw new Error(
      'Step descriptions need a positive count and an in-range integer step.',
    );
}
