<p align="center">
  <img src="./starter/public/favicon.svg" alt="immerslides" width="128" height="128" />
</p>

# immerslides

![Language: TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Node.js 26+](https://img.shields.io/badge/Node.js-26%2B-339933?logo=nodedotjs&logoColor=white)
![pnpm 12.20.0](https://img.shields.io/badge/pnpm-12.20.0-F69220?logo=pnpm&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

React presentations with immersive code and flow walkthroughs. Write slides as React components, reveal code and flows one focus at a time, and publish the same deck as a scrolling reading site.

**English** | [繁體中文](README.zh-TW.md)

## Features

- **Full-page clicks.** One click advances to the next complete slide. Add extra steps only where the talk needs them.
- **Code walkthroughs.** `CodeBlock` highlights code in TypeScript, Python, Java, SQL, JSON, YAML, Bash, HTML, CSS, and more, and steps through it one focus at a time.
- **Flow timelines.** `Timeline`, `FlowNode`, and `FlowConnector` show a process and its steps.
- **Presenter mode.** Press `P` for a window with the current slide, the next slide, speaker notes, and a timer.
- **Navigator.** Press `O` to browse chapters and slides as an outline or thumbnails, and filter the slides you marked.
- **Shareable URLs.** Every slide and step has a link, such as `/#/code-walkthrough?step=2`.
- **Reading version.** `Site` publishes the same deck as a scrolling page.
- **Reduced motion.** Transitions turn off for people who prefer less motion, and all content stays visible.
- **Agent skill.** A bundled skill helps AI coding agents write and revise decks.

## Quick start

### Try the demo

You need Node.js 26 or later and pnpm 12.20.0. The repository pins pnpm in its `packageManager` field, and `.nvmrc` pins Node.

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints, usually `http://127.0.0.1:5173/`. The demo covers layouts, flow diagrams, code highlighting, step-by-step focus, presenter mode, and playback. Three routes are fixed: `/` shows the view set in `starter/src/config.ts`, `/slides/` shows the presentation, and `/site/` shows the scrolling reading view.

### Create your own presentation

The package is not on npm yet. From this repository, pack it, then create a project from the tarball:

```sh
pnpm pack --out immerslides.tgz
TARBALL="$PWD/immerslides.tgz"
node bin/immerslides.mjs create ../my-presentation
cd ../my-presentation
pnpm add "$TARBALL"
pnpm dev
```

The `create` command copies the starter project and the two agent skills into the new directory. It refuses to write into a non-empty directory and does not install dependencies, so run `pnpm add` before `pnpm dev`.

After the package is published, you can run `pnpm dlx immerslides create my-presentation`, then `pnpm install` and `pnpm dev`.

To install from GitHub Packages instead, set the registry for the `@<repository-owner>` scope and log in with a token that has `read:packages`. Projects created by the CLI map the scoped package to `immerslides` with an npm alias, so the import paths stay the same.

Start with these files:

| File              | What to change                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `src/deck.tsx`    | Your slides, their order, the chapters, and the speaker notes. It holds the demo content now. |
| `src/config.ts`   | `defaultView` (what `/` shows) and `locale` (`zh-Hant` or `en`).                              |
| `src/site.tsx`    | The reading view. Usually no change is needed.                                                |
| `src/styles.css`  | Styles for the demo only. Replace them with your own, or delete them.                         |
| `src/examples.ts` | Sample code and timeline data for the demo. Delete it when your deck no longer uses it.       |

## Use in your React project

Import the styles once, in the entry file, and pass a deck to `Player`:

```tsx
import { Player } from 'immerslides/player';
import 'immerslides/styles.css';
import { deck } from './deck';

export function App() {
  return <Player deck={deck} />;
}
```

The stylesheet is required. Without it the player renders with no layout.

Define the deck with `defineDeck`. It sets the slides, their order, the chapters, and a `RenderSlide` component that draws each slide:

```tsx
import { defineDeck, SlideFrame, type SlideRenderProps } from 'immerslides';

function RenderSlide(props: SlideRenderProps) {
  return (
    <SlideFrame {...props} deck={deck} footer="Team talk">
      <h1>Every commit gets feedback</h1>
    </SlideFrame>
  );
}

export const deck = defineDeck({
  id: 'ci-presentation',
  title: 'CI presentation',
  version: 1,
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'opening', title: 'Every commit gets feedback', steps: 1 },
    { id: 'pipeline', title: 'Read the pipeline at a glance', steps: 1 },
  ],
  previews: [{ slideId: 'opening' }],
  RenderSlide,
});
```

Each slide advances with one click by default, which is `steps: 1`. Set a larger `steps` only when a slide needs focus states. `steps` counts the initial state, so `steps: 2` gives the values `0` and `1`.

Slide and deck options:

- `SlideFrame` takes `layout="image"` for a full-slide picture with no chapter rail, heading, or footer. Use `header={false}` to hide the heading and `footer={false}` to hide the footer.
- `presenter: false` removes the presenter button and the `P` shortcut from a deck that does not need them.
- `chapterRail: { toggle: true }` lets the audience collapse the chapter rail. A chapter with `numbered: false` is listed without a number, and the other chapters still count from 01.

### Choosing an entry point

The main entry exports everything: the authoring components, the player, and the site view. Bundlers remove the parts you do not use, so `import { CodeWindow } from 'immerslides'` adds only the code window to your bundle. When a file needs only one job, use the entry for that job:

| Import                                                                                           | Provides                                                                                          | Use it for                        |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | --------------------------------- |
| `immerslides`                                                                                    | Everything: `defineDeck`, `SlideFrame`, the code and flow components, `Player`, `Site`, and hooks | Most code                         |
| `immerslides/player`                                                                             | `Player`, `SlideNavigator`, `SlidePreview`, `usePlayback`, `getSlideHref`, `fadeTransition`       | Files that only play a deck       |
| `immerslides/site`                                                                               | `Site`, `SiteStory`, `getSiteHref`                                                                | The reading view                  |
| `immerslides/presenter`                                                                          | `PresenterConsole`, `PresenterSync`, `stepCue` (optional, see below)                              | The console and the audience sync |
| `immerslides/styles.css`                                                                         | All global styles. Import once.                                                                   | Styles                            |
| `immerslides/styles/base.css`, `immerslides/styles/presenter.css`, `immerslides/styles/site.css` | The style parts. Import `base.css` first, then the parts you use.                                 | Shipping less CSS                 |

#### Deprecated entries

These entries still work, but they will be removed in a future release. Move to the entry in the right column:

| Deprecated                                                                                                    | Use instead                            |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `immerslides/deck`                                                                                            | `immerslides`                          |
| `immerslides/slide-frame`, `immerslides/chapter-guide`                                                        | `immerslides`                          |
| `immerslides/slide-navigator`, `immerslides/slide-preview`                                                    | `immerslides/player`, or `immerslides` |
| `immerslides/code-block`, `immerslides/code-window`, `immerslides/highlighted-code`                           | `immerslides`                          |
| `immerslides/timeline`, `immerslides/flow-node`, `immerslides/flow-connector`, `immerslides/step-description` | `immerslides`                          |
| `immerslides/presenter-console`, `immerslides/presenter-sync`                                                 | `immerslides/presenter`                |

To ship less CSS, import `immerslides/styles/base.css` first and then only the parts you use. `styles.css` is the three parts together.

Syntax highlighting loads the language the first time a code block needs it, so the main entry does not include highlight.js. Until then, code shows as plain text with the same layout.

## Writing slides

- **Keep the click rhythm.** Advance whole slides by default. A flow slide shows at most three nodes; carry a longer flow onto a continuation slide.
- **Walk through code and flows.** `CodeBlock` and `Timeline` take `steps`, which focus one section at a time. See [immersive walkthroughs](skills/immerslides-en/references/immersive.md).
- **Write speaker notes.** Add `notes` to a slide. The notes appear only in the presenter window, never on the audience slide.
- **Share links.** Give a slide a `slug` for a stable link, and build links inside the content with `getSlideHref(deck, id, step)`.
- **Translate.** Use `translations` in `defineDeck`. See [Localization](#localization).

The guides cover the rest:

- [Authoring guide](skills/immerslides-en/references/authoring.md): deck definitions and the public API
- [Features](skills/immerslides-en/references/features.md): what each feature is for
- [Immersive walkthroughs](skills/immerslides-en/references/immersive.md): step-by-step code and flow focus
- [Composition](skills/immerslides-en/references/composition.md): custom layouts with the standalone components
- [Presenter mode](skills/immerslides-en/references/presenter.md): notes, next-slide preview, timer, and the console
- [Slide URLs](skills/immerslides-en/references/urls.md): slugs, hash URLs, and `getSlideHref`
- [Site view](skills/immerslides-en/references/site.md): publishing the deck as a reading page

The Chinese versions are in [`skills/immerslides/references/`](skills/immerslides/references/).

## Reading view

`Site` from `immerslides/site` renders the same deck as a scrolling page. The starter's `src/site.tsx` shows the usage:

```tsx
import { Site } from 'immerslides/site';

<Site deck={deck} presentationHref="./slides/" locale="en" />;
```

`presentationHref` is the address of the presentation, so readers can switch to it.

## Playing and sharing

| Key                 | Action                                                   |
| ------------------- | -------------------------------------------------------- |
| → or Space          | Next step. By default, this advances to the next slide.  |
| ←                   | Previous slide, or the previous explicitly defined step. |
| Page Down / Page Up | Jump to the next or previous full slide.                 |
| Digits, then Enter  | Jump to a slide number. Esc cancels.                     |
| `O`                 | Open the chapter and slide navigator.                    |
| `F`                 | Toggle fullscreen.                                       |
| `P`                 | Open or focus the presenter window.                      |
| `?`                 | Open the help dialog, which also restarts the deck.      |
| Esc                 | Close menus.                                             |

Reloading restores the slide and step from the URL. If the URL does not name a slide, the player restores the progress saved in the same tab. Start from the beginning with `<Player deck={deck} fresh />`, or restart from the help dialog.

Marks made with the star in the navigator last for the current playback. Reloading or restarting clears them.

## Presenter console (optional)

The presenter console is a separate page for the speaker. It drives an audience page in another window of the same browser over a `BroadcastChannel`. It is not part of `Player`, and a deck works without it.

Put `PresenterSync` in the deck's `Controls` on the audience page, and mount `PresenterConsole` on its own route. Both sides use the same channel name:

```tsx
import { PresenterConsole, PresenterSync } from 'immerslides/presenter';

const Controls = (props) => (
  <>
    <PresenterSync
      deck={deck}
      channel="my-deck"
      slideId={props.state.slideId}
      step={props.state.step}
    />
  </>
);

<PresenterConsole
  deck={deck}
  channel="my-deck"
  audienceHref="../"
  header={<SignOut />}
/>;
```

The console has no sign-in of its own. Pass anything your app needs, such as a sign-out form, as `header`.

## Localization

The player, presenter view, navigator, and site support `zh-Hant` (the default) and `en`. Pass `locale` to `Player` or `Site`:

```tsx
export function App() {
  return <Player deck={deck} locale="en" />;
}
```

Translate slide titles, notes, chapter titles, and the handout with `translations` in `defineDeck`, keyed by locale. Text without a translation falls back to the authored text. Links are built from the authored titles, so they are the same in every language. Slide renderers receive `locale`, and `useI18n()` gives your own components the current `locale` and a translator `t` for the built-in interface text.

## Use with an AI agent

New projects include two skills under `.agents/skills/`: `immerslides` (Chinese) and `immerslides-en` (English). In an agent that supports project skills, invoke one of them with a prompt such as:

```text
$immerslides-en Turn this material into a CI talk.
One click should advance one full slide. Do not split a flow into one click per node.
```

The skills are written for the agent: they say which reference to read for each task and which mistakes to avoid. The sources are [`skills/immerslides/`](skills/immerslides/) (Chinese) and [`skills/immerslides-en/`](skills/immerslides-en/) (English). Keep the two versions in sync when you change one. To add a skill to an existing project, copy the matching folder to `.agents/skills/` in that project.

## Troubleshooting

| Symptom                                                       | What to check                                                                                                                                                                                                                |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The slides have no layout or colors.                          | The entry file must import `immerslides/styles.css`.                                                                                                                                                                         |
| Code appears as plain text for a moment.                      | Highlighting loads a language the first time it is needed. This is expected. For server rendering, await `preloadCodeLanguages([...])` before rendering, and call it with the same languages on the client before hydrating. |
| The presenter window does not open.                           | Allow pop-ups for the site. The player shows a message when the browser blocks the window.                                                                                                                                   |
| The console does not follow the audience.                     | Both pages must use the same `channel` name, and both must be open in the same browser.                                                                                                                                      |
| Saved progress lands on the wrong step after you edit slides. | Increase `version` when you change slides or steps. Start over with `fresh`, or restart from the help dialog.                                                                                                                |
| Install or dev server fails with a Node version error.        | Use Node.js 26 or later (see `.nvmrc`).                                                                                                                                                                                      |

## Deploy

The production build is a static site with a page for the player (`/`, `/slides/`) and the reading view (`/site/`). Deploy the entire build output directory to any static host, and keep the subfolders intact.

## For contributors

Set up the repository from its root:

```sh
nvm install
nvm use
npm install --global pnpm@12.20.0
pnpm install
```

| Command                 | Purpose                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `pnpm dev`              | Run the demo deck                                                    |
| `pnpm build`            | Build the library into `dist/`                                       |
| `pnpm typecheck`        | Run the TypeScript compiler without emitting files                   |
| `pnpm lint`             | Run Biome checks for code, React rules, formatting, and import order |
| `pnpm lint:fix`         | Apply the Biome fixes that are safe to apply automatically           |
| `pnpm test`             | Run unit tests with Vitest                                           |
| `pnpm test:browser`     | Run end-to-end tests with Playwright                                 |
| `pnpm test:package`     | Build the package and verify the installed result                    |
| `pnpm generate:favicon` | Regenerate the favicon                                               |

Browser tests need a Chromium build for Playwright. Install it once with `pnpm exec playwright install --with-deps chromium`.

Project layout:

- `src/`: the library source (components, player, presenter, and site view)
- `bin/`: the `immerslides` CLI, which provides `create`
- `starter/`: the project template that the CLI copies, and the demo app for `pnpm dev`
- `skills/immerslides/` and `skills/immerslides-en/`: the agent skills and their reference documents
- `tests/`: Vitest unit tests and Playwright browser tests
- `scripts/`: build, package smoke test, and favicon generation

### Continuous integration

Pull requests and pushes to `main` run [`verify.yml`](.github/workflows/verify.yml). It runs lint, type checks, unit tests, package verification, and the Chromium browser tests. CodeQL analyzes JavaScript and TypeScript. For private repositories, GitHub Code Security must be enabled first. Dependabot checks the root project, the starter, and GitHub Actions every week.

### Releasing

The **Release** workflow is started manually from `main`. It runs the shared verification, publishes to npm and GitHub Packages, and creates a GitHub Release.

Before the first release:

1. Create an `npm` environment in the GitHub repository that allows deployments only from `main`. Add required reviewers if you want a manual approval step.
2. Add an `NPM_TOKEN` secret to that environment. The token must be allowed to publish `immerslides`.
3. Make sure the repository's `GITHUB_TOKEN` can write packages, and that the organization allows packages under the scope.
4. Commit the version you want to release in `package.json`. The release creates the tag `v<version>`.

On GitHub Packages, the package is published as `@<repository-owner>/immerslides`. The scope uses the lowercase name of the repository owner. Both registries receive the same build.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
