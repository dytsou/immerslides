import type { HLJSApi, LanguageFn } from 'highlight.js';

/* Syntax highlighting loads on first use. The highlight.js core and each language are separate
   chunks, so a deck pays only for the languages it shows, and the main entry pays nothing.
   Until a language is loaded, its code renders as plain text, with the same text and layout.
   Call `preloadCodeLanguages` to load ahead of time, for example before server rendering.
   The table mirrors `highlight.js/lib/common`; tests/languages.test.ts keeps it in sync. */

type LanguageModule = { default: LanguageFn };
type Entry = readonly [
  name: string,
  aliases: readonly string[],
  load: () => Promise<LanguageModule>,
];

const entries: readonly Entry[] = [
  [
    'xml',
    [
      'html',
      'xhtml',
      'rss',
      'atom',
      'xjb',
      'xsd',
      'xsl',
      'plist',
      'wsf',
      'svg',
    ],
    () => import('highlight.js/lib/languages/xml'),
  ],
  ['bash', ['sh', 'zsh'], () => import('highlight.js/lib/languages/bash')],
  ['c', ['h'], () => import('highlight.js/lib/languages/c')],
  [
    'cpp',
    ['cc', 'c++', 'h++', 'hpp', 'hh', 'hxx', 'cxx'],
    () => import('highlight.js/lib/languages/cpp'),
  ],
  ['csharp', ['cs', 'c#'], () => import('highlight.js/lib/languages/csharp')],
  ['css', [], () => import('highlight.js/lib/languages/css')],
  [
    'markdown',
    ['md', 'mkdown', 'mkd'],
    () => import('highlight.js/lib/languages/markdown'),
  ],
  ['diff', ['patch'], () => import('highlight.js/lib/languages/diff')],
  [
    'ruby',
    ['rb', 'gemspec', 'podspec', 'thor', 'irb'],
    () => import('highlight.js/lib/languages/ruby'),
  ],
  ['go', ['golang'], () => import('highlight.js/lib/languages/go')],
  ['graphql', ['gql'], () => import('highlight.js/lib/languages/graphql')],
  ['ini', ['toml'], () => import('highlight.js/lib/languages/ini')],
  ['java', ['jsp'], () => import('highlight.js/lib/languages/java')],
  [
    'javascript',
    ['js', 'jsx', 'mjs', 'cjs'],
    () => import('highlight.js/lib/languages/javascript'),
  ],
  ['json', ['jsonc', 'json5'], () => import('highlight.js/lib/languages/json')],
  [
    'kotlin',
    ['kt', 'kts', 'ktm', 'ktx'],
    () => import('highlight.js/lib/languages/kotlin'),
  ],
  ['less', [], () => import('highlight.js/lib/languages/less')],
  ['lua', ['pluto'], () => import('highlight.js/lib/languages/lua')],
  [
    'makefile',
    ['mk', 'mak', 'make'],
    () => import('highlight.js/lib/languages/makefile'),
  ],
  ['perl', ['pl', 'pm'], () => import('highlight.js/lib/languages/perl')],
  [
    'objectivec',
    ['mm', 'objc', 'obj-c', 'obj-c++', 'objective-c++'],
    () => import('highlight.js/lib/languages/objectivec'),
  ],
  ['php', [], () => import('highlight.js/lib/languages/php')],
  ['php-template', [], () => import('highlight.js/lib/languages/php-template')],
  [
    'plaintext',
    ['text', 'txt'],
    () => import('highlight.js/lib/languages/plaintext'),
  ],
  [
    'python',
    ['py', 'gyp', 'ipython'],
    () => import('highlight.js/lib/languages/python'),
  ],
  [
    'python-repl',
    ['pycon'],
    () => import('highlight.js/lib/languages/python-repl'),
  ],
  ['r', [], () => import('highlight.js/lib/languages/r')],
  ['rust', ['rs'], () => import('highlight.js/lib/languages/rust')],
  ['scss', [], () => import('highlight.js/lib/languages/scss')],
  [
    'shell',
    ['console', 'shellsession'],
    () => import('highlight.js/lib/languages/shell'),
  ],
  ['sql', [], () => import('highlight.js/lib/languages/sql')],
  ['swift', [], () => import('highlight.js/lib/languages/swift')],
  ['yaml', ['yml'], () => import('highlight.js/lib/languages/yaml')],
  [
    'typescript',
    ['ts', 'tsx', 'mts', 'cts'],
    () => import('highlight.js/lib/languages/typescript'),
  ],
  ['vbnet', ['vb'], () => import('highlight.js/lib/languages/vbnet')],
  ['wasm', [], () => import('highlight.js/lib/languages/wasm')],
];

const byKey = new Map<string, Entry>();
for (const entry of entries)
  for (const key of [entry[0], ...entry[1]]) byKey.set(key, entry);

let core: HLJSApi | undefined;
let coreTask: Promise<HLJSApi> | undefined;
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();

function entryFor(language: string | undefined): Entry | undefined {
  return language ? byKey.get(language.toLowerCase()) : undefined;
}

function loadCore(): Promise<HLJSApi> {
  coreTask ??= import('highlight.js/lib/core').then(
    (module) => {
      core = module.default;
      return module.default;
    },
    (error: unknown) => {
      coreTask = undefined;
      throw error;
    },
  );
  return coreTask;
}

function loadEntry(entry: Entry): Promise<void> {
  const [name, , load] = entry;
  let task = pending.get(name);
  if (!task) {
    task = Promise.all([loadCore(), load()]).then(
      ([highlighter, module]) => {
        highlighter.registerLanguage(name, module.default);
        for (const listener of listeners) listener();
      },
      (error: unknown) => {
        pending.delete(name);
        throw error;
      },
    );
    pending.set(name, task);
  }
  return task;
}

/** The loaded highlight.js core, or undefined until a language has been loaded. */
export function loadedHighlighter(): HLJSApi | undefined {
  return core;
}

/** True when `language` needs no loading: it is loaded, or it has no highlighting at all. */
export function isLanguageReady(language?: string): boolean {
  const entry = entryFor(language);
  return !entry || Boolean(core?.getLanguage(entry[0]));
}

/** Starts loading `language` in the background if it is not loaded yet. Failures leave it plain. */
export function requestLanguage(language?: string): void {
  const entry = entryFor(language);
  if (entry && !isLanguageReady(language))
    loadEntry(entry).catch(() => undefined);
}

/** Loads the given languages ahead of rendering, such as before server rendering. Unknown names are skipped. */
export async function preloadCodeLanguages(
  languages: readonly string[],
): Promise<void> {
  await Promise.all(
    languages.map((language) => {
      const entry = entryFor(language);
      return entry ? loadEntry(entry) : undefined;
    }),
  );
}

/** Subscribes to language loads; the listener runs after each one. Returns the unsubscribe function. */
export function subscribeLanguages(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
