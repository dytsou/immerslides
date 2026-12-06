import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import tsconfig from './tsconfig.json' with { type: 'json' };

const { paths } = tsconfig.compilerOptions;

export default defineConfig({
  resolve: {
    /* Tests read the library's source, as the typecheck and the dev server do. A test must not depend on
       dist/, which a fresh checkout does not have until the build runs. */
    alias: Object.entries(paths).map(([name, [source]]) => ({
      find: name === 'immerslides' ? /^immerslides$/ : name,
      replacement: fileURLToPath(new URL(source, import.meta.url)),
    })),
  },
  test: {
    /* ArchUnitTS checks for a global `expect` when it loads (tests/architecture.test.ts). */
    globals: true,
    include: ['tests/*.test.ts'],
  },
});
