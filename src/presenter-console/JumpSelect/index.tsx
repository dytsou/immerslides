import { useI18n } from '../../i18n/context/index.js';
import { pickSlide } from './helpers.js';
import type { JumpProps } from './types.js';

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
