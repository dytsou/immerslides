import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { pageRedirects } from './starter/vite-page-redirects.js';
import tsconfig from './tsconfig.json' with { type: 'json' };

const { compilerOptions } = tsconfig;

export default defineConfig({
  root: 'starter',
  plugins: [react(), pageRedirects()],
  resolve: {
    /* One copy of React for the starter and the library source: without it, hooks run on a second copy. */
    dedupe: ['react', 'react-dom'],
    alias: [
      {
        find: 'immerslides/styles.css',
        replacement: fileURLToPath(
          new URL('./src/styles/index.css', import.meta.url),
        ),
      },
      ...Object.entries(compilerOptions.paths).map(([name, [source]]) => ({
        find: name === 'immerslides' ? /^immerslides$/ : name,
        replacement: fileURLToPath(new URL(source, import.meta.url)),
      })),
    ],
  },
});
