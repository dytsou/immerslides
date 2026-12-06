import { useI18n } from '../i18n/context.js';
import type { SlideDefinition } from '../presentation/types.js';

/* Pick any slide directly. */
/* Jumps to the slide whose id the select now shows. */
function pickSlide(
  slides: readonly SlideDefinition[],
  value: string,
  onPick: (slide: SlideDefinition) => void,
) {
  const picked = slides.find((item) => String(item.id) === value);
  if (picked) onPick(picked);
}

type JumpProps = Readonly<{
  slides: readonly SlideDefinition[];
  value: string;
  onPick: (slide: SlideDefinition) => void;
}>;

export function JumpSelect(props: JumpProps) {
  const { slides, value, onPick } = props;
  const { t } = useI18n();
  return (
    <label className="presenter-jump">
      <span className="presenter-eyebrow">{t('console.jump')}</span>
      <select
        value={value}
        onChange={(event) => pickSlide(slides, event.target.value, onPick)}
        aria-label={t('console.jumpLabel')}
      >
        {slides.map((item, i) => (
          <option key={String(item.id)} value={String(item.id)}>
            {i + 1}. {item.title}
          </option>
        ))}
      </select>
    </label>
  );
}
