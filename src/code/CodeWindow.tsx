import type { ReactNode } from 'react';

export type CodeWindowProps = { filename?: string; children: ReactNode };

export function CodeWindow({ filename, children }: Readonly<CodeWindowProps>) {
  return (
    <figure className="immerslides-code">
      {filename && <figcaption>{filename}</figcaption>}
      {children}
    </figure>
  );
}
