import { PageField } from './PageField.js';
import type { PageNumberInputProps } from './types.js';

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
