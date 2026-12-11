# Contributing to [immerslides](https://github.com/dytsou/immerslides)

Thanks for your interest in immerslides. Contributions of every size are welcome, whether they are:

- Reporting [an issue](https://github.com/dytsou/immerslides/issues/new/choose).
- [Discussing](https://github.com/dytsou/immerslides/issues) the current state of the code.
- Submitting [a fix](https://github.com/dytsou/immerslides/compare).
- Proposing [a new feature](#feature-requests).

## All changes happen through pull requests

Pull requests are the best way to propose a change:

1. Fork the repository, and create your branch from `main`.
2. Add tests for behavior you change. If you change the public API, update the snapshot in `tests/public-api.test.ts` (see [Public API](#public-api)).
3. Update the documentation. Change the README in both languages, and the agent skill in both languages (see [Keep the docs in sync](#keep-the-docs-in-sync)).
4. Run the checks in [Local development](#local-development).
5. Open a pull request. The [pull request template](.github/pull_request_template.md) asks for the type of change, the purpose, and any details a reviewer needs.

## Local development

You need Node.js 26 (see [`.nvmrc`](.nvmrc)) and pnpm 12.20.0 (pinned by the `packageManager` field).

```sh
nvm install
nvm use
npm install --global pnpm@12.20.0
pnpm install
pnpm dev
```

`pnpm dev` runs the demo at `http://127.0.0.1:5173/`. `/slides/` shows the presentation and `/site/` shows the reading view.

Run the same checks that CI runs before you open a pull request:

| Command                 | Purpose                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`              | Run the demo deck                                                                  |
| `pnpm build`            | Build the library into `dist/`, then validate it with publint and arethetypeswrong |
| `pnpm typecheck`        | Run the TypeScript compiler without emitting files                                 |
| `pnpm lint`             | Run Biome checks for code, React rules, formatting, and import order               |
| `pnpm lint:fix`         | Apply the Biome fixes that are safe to apply automatically                         |
| `pnpm test`             | Run unit tests with Vitest                                                         |
| `pnpm test:browser`     | Run end-to-end tests with Playwright                                               |
| `pnpm test:package`     | Build the package, install it into a new project, and verify it                    |
| `pnpm generate:favicon` | Regenerate the favicon                                                             |

Browser tests need a Chromium build for Playwright. Install it once with `pnpm exec playwright install --with-deps chromium`.

Project layout:

- `src/`: the library source (components, player, presenter console, and site view)
- `bin/`: the `immerslides` CLI, which provides `create`
- `starter/`: the project template that the CLI copies, and the demo app for `pnpm dev`
- `skills/immerslides/` and `skills/immerslides-en/`: the agent skills and their reference documents
- `tests/`: Vitest unit tests (`tests/*.test.ts`) and Playwright browser tests (`tests/browser/`)
- `scripts/`: build, package smoke test, and favicon generation

### Test an unpublished build

To try changes from your checkout before they are published, pack the package and create a project from the tarball:

```sh
pnpm pack --out immerslides.tgz
TARBALL="$PWD/immerslides.tgz"
node bin/immerslides.mjs create ../my-presentation
cd ../my-presentation
pnpm add "$TARBALL"
pnpm dev
```

`create` copies the starter and the skills from your checkout. It refuses to write into a non-empty directory and does not install dependencies, so run `pnpm add` before `pnpm dev`.

## Public API

The entry points are listed in the `exports` field of `package.json`. `tests/public-api.test.ts` snapshots those entry points and the names each one exports. A change to the snapshot changes what users can import, so update it on purpose and say so in the pull request.

To retire an entry point, keep it working, move it to the deprecated table in both READMEs, and remove it in a later release.

## Keep the docs in sync

- `README.md` and `README.zh-TW.md` cover the same content, in the same section order.
- `skills/immerslides` (Chinese) and `skills/immerslides-en` (English) describe the same workflow, and their `references/` folders have the same files.
- `create` copies both skills into every new project, so keep their examples working with the current API.

## Code style

Biome checks formatting, lint rules, and import order. Run `pnpm lint`, and `pnpm lint:fix` to apply the fixes that are safe to apply automatically. TypeScript runs in strict mode; run `pnpm typecheck`.

## Continuous integration

Pull requests and pushes to `main` run [`verify.yml`](.github/workflows/verify.yml). It runs lint, type checks, unit tests, package verification, and the Chromium browser tests. In the default `sync` release mode, a push to `main` that changes `package.json` skips this run, because the Release workflow verifies that push itself. In `chained` mode, every push to `main` runs it here, and the Release workflow waits for the result. [CodeQL](.github/workflows/codeql.yml) analyzes JavaScript and TypeScript. For private repositories, GitHub Code Security must be enabled first. Dependabot checks the root project, the starter, and GitHub Actions every week.

## Releasing (maintainers)

The **Release** workflow ([`publish.yml`](.github/workflows/publish.yml)) publishes only a new version. The repository variable `RELEASE_MODE` selects how it verifies first:

- `sync` (default): a push to `main` that changes `package.json` runs the shared verification for that push, then publishes if the `version` changed.
- `chained`: when CI succeeds on a push to `main`, the workflow publishes the tested commit if its `version` has no `v<version>` tag yet. It does not verify again.

A manual run always verifies first and publishes if the `version` changed. After verification, the workflow publishes to npm and GitHub Packages, creates the `v<version>` tag, and creates a GitHub Release. To switch modes, set the repository variable `RELEASE_MODE` to `chained` or `sync` under Settings, then Secrets and variables, then Actions, then Variables. Pre-release versions such as `1.0.0-beta-7` move the `beta` dist-tag and leave `latest` unchanged.

Before the first release:

1. Create an `npm` environment in the GitHub repository that allows deployments only from `main`. Add required reviewers if you want a manual approval step.
2. Add an `NPM_TOKEN` secret to that environment. The token must be allowed to publish `immerslides`.
3. Make sure the repository's `GITHUB_TOKEN` can write packages, and that the organization allows packages under the scope.

To release a new version, set `version` in `package.json`, set the `immerslides` dependency in `starter/package.json` to `^<version>`, then commit both and push to `main`.

On GitHub Packages, the package is published as `@<repository-owner>/immerslides`. The scope uses the lowercase name of the repository owner. Both registries receive the same build.

## Any contributions you make will be under the MIT Software License

In short, when you submit changes, your submissions are understood to be under the same [MIT License](LICENSE) that covers the project. Feel free to contact the maintainers if that is a concern.

## Report issues and bugs

We use [GitHub issues](https://github.com/dytsou/immerslides/issues) to track bugs. [Open a new issue](https://github.com/dytsou/immerslides/issues/new/choose); that is all it takes.

**Great bug reports** tend to have:

- A quick summary and background
- Steps to reproduce, as specific as you can
- What actually happened, and what you expected to happen
- The versions you used: `immerslides` from `package.json` and the output of `pnpm --version`
- Notes: what you think is causing it, and what you already tried

Before you report a problem with a new project, check the troubleshooting table in the [README](README.md#troubleshooting).

## Feature requests

**Great feature requests** tend to have:

- A quick summary of the idea
- What you want to add, and why
- Additional context, such as an example deck, a screenshot, or a link to related work
