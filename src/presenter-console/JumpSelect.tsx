import { useI18n } from '../i18n/context.js';
import type { SlideDefinition } from '../presentation/types.js';

/* Pick any slide directly. */
export function JumpSelect({
  slides,
  value,
  onPick,
}: Readonly<{
  slides: readonly SlideDefinition[];
  value: string;
  onPick: (slide: SlideDefinition) => void;
}>) {
  const { t } = useI18n();
  return (
    <label className="presenter-jump">
      <span className="presenter-eyebrow">{t('console.jump')}</span>
      <select
        value={value}
        onChange={(event) => {
          const picked = slides.find(
            (item) => String(item.id) === event.target.value,
          );
          if (picked) onPick(picked);
        }}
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
