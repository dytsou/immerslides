import type { MessageKey } from '../messages.js';

export type Translator = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;
