import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';
import { useI18n } from '../i18n/context.js';
import type { DeckDefinition, PresentationActions } from './types.js';

type PageNumberInputProps = {
  deck: DeckDefinition;
  index: number;
  onJump: PresentationActions['jump'];
  inputRef: RefObject<HTMLInputElement | null>;
};

type PageFieldProps = {
  deck: DeckDefinition;
  index: number;
  inputRef: RefObject<HTMLInputElement | null>;
};

/* Returns the field to the current page's number when the viewer leaves it. */
function showCurrentPage(input: HTMLInputElement, index: number) {
  input.value = String(index + 1).padStart(2, '0');
}

/* Escape leaves the field without jumping. */
function blurOnEscape(event: ReactKeyboardEvent<HTMLInputElement>) {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  event.currentTarget.blur();
}

/* The number field itself. It shows the current page and returns to it when the viewer leaves it. */
function PageField(props: PageFieldProps) {
  const { deck, index, inputRef } = props;
  const { t } = useI18n();
  return (
    <input
      key={index}
      ref={inputRef}
      type="number"
      min={1}
      max={deck.slides.length}
      step={1}
      required
      defaultValue={String(index + 1).padStart(2, '0')}
      aria-label={t('page.label')}
      title={t('page.hint', { total: deck.slides.length })}
      style={{ width: `${Math.max(2, String(deck.slides.length).length)}ch` }}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={(event) => showCurrentPage(event.currentTarget, index)}
      onKeyDown={blurOnEscape}
    />
  );
}

export function PageNumberInput({
  deck,
  index,
  onJump,
  inputRef,
}: Readonly<PageNumberInputProps>) {
  return (
    <form
      className="nav-position"
      onSubmit={(event) => {
        event.preventDefault();
        const input = inputRef.current!;
        const page = input.valueAsNumber;
        if (
          !input.validity.valid ||
          !Number.isSafeInteger(page) ||
          !deck.slides[page - 1]
        )
          return;
        onJump(deck.slides[page - 1].id);
        input.blur();
      }}
    >
      <PageField deck={deck} index={index} inputRef={inputRef} />
      <span>/ {deck.slides.length}</span>
    </form>
  );
}
