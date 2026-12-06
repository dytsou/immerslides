import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'tsdown';

/* Style parts in cascade order. styles.css is their concatenation; each part is also published on its
   own, so a consumer can leave out the parts it does not use. */
const styleParts = ['base.css', 'presenter.css', 'site.css'];

/* Entry points that are not JavaScript (stylesheets) or not type-checked (package.json). */
const nonTypeEntrypoints = [
  './styles.css',
  './styles/base.css',
  './styles/presenter.css',
  './styles/site.css',
  './kit/styles.css',
  './phone/styles.css',
  './package.json',
];

/* Shared by every build: one ES module per source file (unbundled), declarations from the matching
   tsconfig, and npm packages left as imports. Only `root`, `entry`, and the tsconfig differ.
   The declarations are emitted by the TypeScript 7.0 native compiler through rolldown-plugin-dts,
   which warns that this path is deprecated. TypeScript 7.1 is not released yet, and the alternatives
   (TypeScript 6 or isolatedDeclarations) need a different compiler or explicit annotations on every
   export. Remove this suppression once TypeScript 7.1 or later is installed. */
const shared = {
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  unbundle: true,
  deps: { neverBundle: true },
  suppressWarnings: [/`tsgo` generator on TypeScript 7\.0 is deprecated/],
} as const;

export default defineConfig([
  {
    ...shared,
    entry: ['src/**/*.{ts,tsx}', '!src/**/*.test.*'],
    root: 'src',
    outDir: 'dist',
    clean: true,
    dts: { tsconfig: 'tsconfig.build.json' },
    copy: { from: 'src/styles/*.css', to: 'dist/styles' },
    hooks: {
      'build:before': async () => {
        const texts = await Promise.all(
          styleParts.map((part) => readFile(`src/styles/${part}`, 'utf8')),
        );
        /* A clean checkout has no dist folder yet, so create it before writing the combined stylesheet. */
        await mkdir('dist', { recursive: true });
        await writeFile('dist/styles.css', texts.join(''));
      },
    },
    /* Checked on every build, after the outputs exist: the package's exports must point at real files,
       and its declarations must resolve for the consumers the package supports (ESM only). */
    publint: { level: 'error' },
    attw: {
      profile: 'esm-only',
      level: 'error',
      excludeEntrypoints: nonTypeEntrypoints,
    },
  },
  {
    ...shared,
    entry: [
      'flagship/**/*.{ts,tsx}',
      'admin/**/*.{ts,tsx}',
      'kit/**/*.{ts,tsx}',
      'phone/**/*.{ts,tsx}',
      'durable-objects/**/*.{ts,tsx}',
      '!durable-objects/room.ts',
      '!**/*.test.*',
    ],
    root: '.',
    outDir: 'dist',
    dts: { tsconfig: 'tsconfig.features.json' },
    copy: [
      { from: 'kit/kit.css', to: 'dist/kit' },
      { from: 'phone/phone.css', to: 'dist/phone' },
    ],
  },
  {
    ...shared,
    entry: ['durable-objects/room.ts'],
    root: '.',
    outDir: 'dist',
    /* Provided by the Workers runtime, not by an npm package, so it stays an import. */
    deps: { neverBundle: [/^cloudflare:/] },
    dts: { tsconfig: 'tsconfig.features-server.json' },
  },
]);
