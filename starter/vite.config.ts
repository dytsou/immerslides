import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { pageRedirects, pages } from './vite-page-redirects.ts';

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react(), pageRedirects(), cloudflare()],
  base: './',
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  build: {
    rolldownOptions: {
      input: {
        main: entry('./index.html'),
        ...Object.fromEntries(
          pages.map((page) => [
            page.replaceAll('/', '-'),
            entry(`./${page}/index.html`),
          ]),
        ),
      },
    },
  },
});
