import type { ReactNode } from 'react';

/* The chapter name and the slide title, above the content. */
export function FrameHeading({
  label,
  title,
}: Readonly<{
  label: ReactNode;
  title: string;
}>) {
  return (
    <header className="immerslides-heading">
      <p>{label}</p>
      <h1>{title}</h1>
    </header>
  );
}
