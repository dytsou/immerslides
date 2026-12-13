import type { ReactNode } from 'react';
import { locale } from './config';

/** Markup in both languages, written side by side: `<Tr zh={<>…</>} en={<>…</>} />`.
    Plain strings use `tr(zh, en)` from config.ts instead. */
export function Tr({ zh, en }: Readonly<{ zh: ReactNode; en: ReactNode }>) {
  return <>{locale === 'en' ? en : zh}</>;
}
