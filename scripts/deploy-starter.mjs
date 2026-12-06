import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

/* Every check must pass before the starter is deployed. They follow the Verify workflow, then build
   the starter and dry-run its Wrangler config. The deploy itself is the last step, and only runs when
   each check above it has passed. */
const checks = [
  ['pnpm', ['lint']],
  ['pnpm', ['typecheck']],
  ['pnpm', ['test']],
  ['pnpm', ['test:package']],
  ['pnpm', ['test:browser']],
  ['pnpm', ['build']],
  ['pnpm', ['--dir', 'starter', 'build']],
  ['pnpm', ['--dir', 'starter', 'exec', 'wrangler', 'deploy', '--dry-run']],
];

const run = (command, args) => {
  console.log(`\n> ${command} ${args.join(' ')}`);
  return spawnSync(command, args, { cwd: root, stdio: 'inherit' }).status === 0;
};

/* A deploy ships what is on disk, so it must come from committed code only. git runs from a fixed
   system location, not from whichever directory on PATH is found first. */
const gitPaths = [
  '/usr/bin/git',
  '/opt/homebrew/bin/git',
  '/usr/local/bin/git',
];
const git = gitPaths.find((candidate) => existsSync(candidate));
if (!git) {
  console.error('git was not found in a fixed location. Deployment stopped.');
  process.exit(1);
}
const status = spawnSync(git, ['status', '--porcelain'], {
  cwd: root,
  encoding: 'utf8',
});
if (status.status !== 0) {
  console.error('Cannot read git status. Deployment stopped.');
  process.exit(1);
}
if (status.stdout.trim()) {
  console.error(
    'Commit or remove these changes before deploying. Deployment stopped.\n' +
      status.stdout,
  );
  process.exit(1);
}

for (const [command, args] of checks) {
  if (!run(command, args)) {
    console.error(
      `\nCheck failed: ${command} ${args.join(' ')}. Deployment stopped before wrangler deploy.`,
    );
    process.exit(1);
  }
}

console.log('\nAll checks passed. Deploying the starter.');
if (!run('pnpm', ['--dir', 'starter', 'exec', 'wrangler', 'deploy'])) {
  process.exit(1);
}
