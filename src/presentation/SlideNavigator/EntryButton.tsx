import type { EntryProps } from './types.js';

/* The button that selects a page: its number and its title. */
export function EntryButton(props: EntryProps & { current: boolean }) {
  const { slide, index, current, context } = props;
  return (
    <button
      ref={current ? context.selected : undefined}
      type="button"
      data-target={slide.id}
      className={current ? 'selected' : undefined}
      aria-current={current ? 'page' : undefined}
      onClick={() => context.onSelect(slide.id)}
    >
      <span className="navigator-page">
        {String(index + 1).padStart(2, '0')}
      </span>
      <strong>{slide.title}</strong>
    </button>
  );
}
