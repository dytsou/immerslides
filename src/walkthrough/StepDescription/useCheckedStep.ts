import { checkStep } from './helpers.js';

/* Checks the step against its count, so a bad step fails before anything renders. */
export function useCheckedStep(step: number, count: number) {
  checkStep(step, count);
}
