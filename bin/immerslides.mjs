#!/usr/bin/env node
import {
  cp,
  lstat,
  mkdir,
  readdir,
  readFile,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const metadata = JSON.parse(
  await readFile(path.join(root, 'package.json'), 'utf8'),
);
const args = process.argv.slice(2);

function trimHyphens(value) {
  let start = 0;
  let end = value.length;
  while (start < end && value[start] === '-') start += 1;
  while (end > start && value[end - 1] === '-') end -= 1;
  return value.slice(start, end);
}

try {
  if (
    args.length === 0 ||
    (args.length === 1 && ['--help', '-h'].includes(args[0]))
  ) {
    console.log(
      'Usage: immerslides create <directory>\nCreates a React/Vite presentation and its project skill.',
    );
  } else if (args.length === 1 && args[0] === '--version') {
    console.log(metadata.version);
  } else {
    if (
      args.length !== 2 ||
      args[0] !== 'create' ||
      !args[1] ||
      args[1].startsWith('-')
    )
      throw new Error('Usage: immerslides create <directory>');
    const destination = path.resolve(args[1]);
    const existing = await lstat(destination).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (
      existing &&
      (!existing.isDirectory() || (await readdir(destination)).length > 0)
    )
      throw new Error(
        'The destination must be a new or empty directory. Existing files were not changed.',
      );
    const skills = ['immerslides', 'immerslides-en'];
    await Promise.all(
      skills.map((name) =>
        readFile(path.join(root, 'skills', name, 'SKILL.md')),
      ),
    );
    await mkdir(destination, { recursive: true });
    // Build output, installed dependencies, local CLI state, and macOS Finder metadata belong to
    // the machine that made them. They are copied from a checkout, so skip them explicitly.
    const skipped = (source) =>
      ![
        'node_modules',
        'dist',
        '.wrangler',
        '.cloudflare',
        '.DS_Store',
      ].includes(path.basename(source));
    const starter = path.join(root, 'starter');
    await Promise.all(
      (await readdir(starter)).map((entry) =>
        cp(path.join(starter, entry), path.join(destination, entry), {
          recursive: true,
          force: false,
          errorOnExist: true,
          filter: skipped,
        }),
      ),
    );
    await Promise.all(
      skills.map((name) =>
        cp(
          path.join(root, 'skills', name),
          path.join(destination, '.agents/skills', name),
          {
            recursive: true,
            force: false,
            errorOnExist: true,
            filter: skipped,
          },
        ),
      ),
    );
    const projectPath = path.join(destination, 'package.json');
    const project = JSON.parse(await readFile(projectPath, 'utf8'));
    project.name =
      trimHyphens(
        path
          .basename(destination)
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-'),
      ) || 'my-immerslides';
    // Pin the exact version. A caret range over pre-releases such as 1.0.0-beta-10 also
    // matches older betas, because semver orders "beta-9" above "beta-10".
    project.dependencies.immerslides =
      metadata.name === 'immerslides'
        ? metadata.version
        : `npm:${metadata.name}@${metadata.version}`;
    await writeFile(projectPath, `${JSON.stringify(project, null, 2)}\n`);
    // The Worker name must be unique in the Cloudflare account, so it follows the project name.
    const configPath = path.join(destination, 'cloudflare.config.ts');
    const config = await readFile(configPath, 'utf8');
    await writeFile(
      configPath,
      config.replace("name: 'immerslides-starter'", `name: '${project.name}'`),
    );
    await writeFile(
      path.join(destination, '.gitignore'),
      'node_modules/\ndist/\n.wrangler/\n.cloudflare/\n.DS_Store\n',
    );
    // TypeScript 7 ships its compiler as a per-architecture package. A pnpm that runs under
    // emulation (an x64 pnpm on an Apple Silicon Mac, for example) would install only its own
    // architecture, and `pnpm build` would then fail. Ask for every architecture.
    // The starter may already ship a workspace file (for example, approved build scripts for workerd).
    // Keep what it has and add the architectures after it.
    const workspacePath = path.join(destination, 'pnpm-workspace.yaml');
    const workspace = await readFile(workspacePath, 'utf8').catch((error) => {
      if (error.code !== 'ENOENT') throw error;
      return '';
    });
    const separator = workspace && !workspace.endsWith('\n') ? '\n' : '';
    await writeFile(
      workspacePath,
      `${workspace}${separator}supportedArchitectures:\n  os:\n    - current\n  cpu:\n    - current\n    - x64\n    - arm64\n`,
    );
    const shellQuoteEscape = String.raw`'\''`;
    const shellDirectory = `'${destination.replaceAll("'", shellQuoteEscape)}'`;
    console.log(
      `Created ${destination}\n\nRun:\n  cd ${shellDirectory}\n  pnpm install\n  pnpm dev\n\nUse $immerslides (Chinese) or $immerslides-en (English) to create or revise the presentation.`,
    );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
