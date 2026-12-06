import type { CodeLineRange } from '../highlighting.js';

export function FocusBands({
  focus,
}: Readonly<{
  focus: readonly CodeLineRange[] | undefined;
}>) {
  return (
    <>
      {focus?.map(([start, end]) => (
        <span
          key={`${start}-${end}`}
          className="immerslides-code-focus"
          aria-hidden
          style={{
            transform: `translateY(${(start - 1) * 1.6}em)`,
            height: `${(end - start + 1) * 1.6}em`,
          }}
        />
      ))}
    </>
  );
}
