import hljs from 'highlight.js/lib/common';
import { expect, it, vi } from 'vitest';
import { loadedHighlighter, preloadCodeLanguages } from '../src/code/languages';

it('covers every language and alias that highlight.js common registers', async () => {
  const names = hljs.listLanguages();
  const aliases = names.flatMap(
    (name) => hljs.getLanguage(name)?.aliases ?? [],
  );
  await preloadCodeLanguages([...names, ...aliases]);
  const core = loadedHighlighter();
  expect(core).toBeDefined();
  for (const name of names)
    expect(core?.getLanguage(name), `language ${name}`).toBeTruthy();
  for (const alias of aliases)
    expect(core?.getLanguage(alias), `alias ${alias}`).toBeTruthy();
});

it('skips unknown language names when preloading', async () => {
  await expect(
    preloadCodeLanguages(['no-such-language']),
  ).resolves.toBeUndefined();
});

it('stays plain until its language is loaded, then highlights', async () => {
  vi.resetModules();
  const { highlightLines } = await import('../src/code/highlighting');
  const languages = await import('../src/code/languages');
  const hasColor = (source: string, language: string) =>
    highlightLines(source, language)
      .flat()
      .some((token) => token.className?.includes('hljs-'));
  expect(languages.isLanguageReady('python')).toBe(false);
  expect(hasColor('print(1)', 'python')).toBe(false);
  expect(languages.isLanguageReady('no-such-language')).toBe(true);
  await languages.preloadCodeLanguages(['python']);
  expect(languages.isLanguageReady('python')).toBe(true);
  expect(hasColor('print(1)', 'python')).toBe(true);
});

it('notifies subscribers when a requested language finishes loading', async () => {
  vi.resetModules();
  const languages = await import('../src/code/languages');
  const listener = vi.fn();
  const unsubscribe = languages.subscribeLanguages(listener);
  languages.requestLanguage('yaml');
  await vi.waitFor(() => expect(languages.isLanguageReady('yaml')).toBe(true));
  expect(listener).toHaveBeenCalled();
  unsubscribe();
});
