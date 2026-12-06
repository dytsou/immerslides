import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    /* ArchUnitTS checks for a global `expect` when it loads (tests/architecture.test.ts). */
    globals: true,
    include: ['tests/*.test.ts'],
  },
});
