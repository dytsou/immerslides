import type { SlideDefinition } from '../../presentation/types.js';

/* Pick any slide directly. */
/* Jumps to the slide whose id the select now shows. */
export function pickSlide(
  slides: readonly SlideDefinition[],
  value: string,
  onPick: (slide: SlideDefinition) => void,
) {
  const picked = slides.find((item) => String(item.id) === value);
  if (picked) onPick(picked);
}
