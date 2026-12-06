import { execFileSync } from 'node:child_process';
import {
  access,
  copyFile,
  mkdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/* Style parts in cascade order. styles.css is their concatenation; each part is also
   published on its own, so a consumer can leave out the parts it does not use. */
const styleParts = ['base.css', 'presenter.css', 'site.css'];

const output = new URL('../dist/', import.meta.url);
await rm(output, { recursive: true, force: true });
/* The core (src/), then the optional feature folders. Each config emits into dist/ under its own
   folder names, so the core entry (dist/index.js) never includes a feature. The Durable Object
   class needs the Workers types, so it is compiled by its own config. */
const tsc = fileURLToPath(
  new URL('../node_modules/typescript/bin/tsc', import.meta.url),
);
for (const project of [
  'tsconfig.build.json',
  'tsconfig.features.json',
  'tsconfig.features-server.json',
]) {
  execFileSync(
    process.execPath,
    [tsc, '-p', fileURLToPath(new URL(`../${project}`, import.meta.url))],
    { stdio: 'inherit' },
  );
}
/* Plain stylesheets of the optional kit and phone: copied as they are, next to their compiled code. */
for (const [from, to] of [
  ['../kit/kit.css', '../dist/kit/kit.css'],
  ['../phone/phone.css', '../dist/phone/phone.css'],
]) {
  await copyFile(new URL(from, import.meta.url), new URL(to, import.meta.url));
}
const sourceStyles = new URL('../src/styles/', import.meta.url);
await mkdir(new URL('styles/', output), { recursive: true });
const texts = await Promise.all(
  styleParts.map((part) => readFile(new URL(part, sourceStyles), 'utf8')),
);
await Promise.all(
  styleParts.map((part, index) =>
    writeFile(new URL(`styles/${part}`, output), texts[index]),
  ),
);
await writeFile(new URL('styles.css', output), texts.join(''));
await access(new URL('index.js', output));
await access(new URL('index.d.ts', output));
