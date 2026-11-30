import { execFileSync } from 'node:child_process';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/* Style parts in cascade order. styles.css is their concatenation; each part is also
   published on its own, so a consumer can leave out the parts it does not use. */
const styleParts = ['base.css', 'presenter.css', 'site.css'];

const output = new URL('../dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
execFileSync(
  process.execPath,
  [
    fileURLToPath(
      new URL('../node_modules/typescript/bin/tsc', import.meta.url),
    ),
    '-p',
    fileURLToPath(new URL('../tsconfig.build.json', import.meta.url)),
  ],
  { stdio: 'inherit' },
);
const sourceStyles = new URL('../src/styles/', import.meta.url);
await mkdir(new URL('styles/', output), { recursive: true });
let styles = '';
for (const part of styleParts) {
  const text = await readFile(new URL(part, sourceStyles), 'utf8');
  await writeFile(new URL(`styles/${part}`, output), text);
  styles += text;
}
await writeFile(new URL('styles.css', output), styles);
await access(new URL('index.js', output));
await access(new URL('index.d.ts', output));
