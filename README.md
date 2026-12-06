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
- **Controlled player.** Pass `cue` to `Player` to show a given slide, and leave the viewer's own progress alone.
- **Slide kit and phone chat.** Optional, ready-made slide parts for flows, cards, and chat-style discussions.
- **Agent skill.** A bundled skill helps AI coding agents write and revise decks.

## Quick start

### Try the demo

You need Node.js 26 or later and pnpm 12.20.0. The repository pins pnpm in its `packageManager` field, and `.nvmrc` pins Node.

```sh
pnpm install
pnpm dev
```

Open the URL Vite prints, usually `http://127.0.0.1:5173/`. The demo covers layouts, flow diagrams, code highlighting, step-by-step focus, presenter mode, and playback. Four routes are fixed: `/` shows the view set in `starter/src/config.ts`, `/slides/` shows the presentation, `/site/` shows the scrolling reading view, and `/presenter/` shows the presenter console.

### Create your own presentation

Run the `create` command in any one of three ways:

1. **Without installing anything**, for a one-off project:

   ```sh
   pnpm dlx immerslides@beta create my-presentation
   ```

2. **Install once, then use it anywhere**:

   ```sh
   pnpm add -g immerslides@beta
   immerslides create my-presentation
   ```

   If `immerslides` is not found after the install, run `pnpm setup` once, then open a new terminal.

3. **From a project that already depends on immerslides**:

   ```sh
   pnpm exec immerslides create ../my-presentation
   ```

   This works only inside a project where `immerslides` is installed, such as a project you created earlier. In any other folder, `pnpm exec` reports that the command is not found. To add the dependency first, run `pnpm add -D immerslides@beta`.

Then open the new project:

```sh
cd my-presentation
pnpm install
pnpm dev
```

The `create` command copies the starter project and the two agent skills into the new directory. It refuses to write into a non-empty directory and does not install dependencies, so run `pnpm install` first.

`@beta` selects the current pre-release. The `latest` tag still points to an older version, so without `@beta` you get that older CLI. pnpm skips versions published less than 24 hours earlier when it resolves a tag, so for a while after a release `@beta` can install an older version than the newest one. Until then, use the exact version, for example `immerslides@1.0.0-beta-8`.

To install from GitHub Packages instead, set the registry for the `@<repository-owner>` scope and log in with a token that has `read:packages`. Projects created by the CLI map the scoped package to `immerslides` with an npm alias, so the import paths stay the same.

Start with these files:

| File              | What to change                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `src/deck.tsx`    | Your slides, their order, the chapters, and the speaker notes. It holds the demo content now.                             |
| `src/config.ts`   | `defaultView` (what `/` shows), `locale` (`zh-Hant` or `en`), and `presenterChannel` (links `/slides/` to `/presenter/`). |
| `src/site.tsx`    | The reading view. Usually no change is needed.                                                                            |
| `src/styles.css`  | Styles for the demo only. Replace them with your own, or delete them.                                                     |
| `src/examples.ts` | Sample code and timeline data for the demo. Delete it when your deck no longer uses it.                                   |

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
- `transition` sets how slides change. By default they change without animation. `transition: fadeTransition(0.3)` fades between slides, and the number is the duration in seconds.
- `handout: { title, href }` adds a handout link to the help dialog. Translate its title with `translations`.
- `Overlay` draws over each slide on the stage, and `Help` adds your own text to the help dialog.

### Controlled player

Pass `cue` to `Player` to show a given slide and step:

```tsx
<Player deck={deck} cue={{ slideId: 'pipeline', step: 0 }} />;
```

A player with a `cue` shows that position and nothing else. It does not move by itself, its keys and buttons do nothing, and it does not read or write the URL or the saved progress, so the viewer's own progress is kept. Give it a new `cue` to move it. Remove the `cue` to return to a player the viewer controls, which resumes from the cue's position.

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

The optional slide kit and phone chat have their own entries, `immerslides/kit` and `immerslides/phone`, with their styles at `immerslides/kit/styles.css` and `immerslides/phone/styles.css`. See [Optional slide components](#optional-slide-components).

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

`minScale` is the smallest scale a page is drawn at. It defaults to `0.5`, which keeps the narrow reading layout on phones. Lower it, for example to `0.1`, to fit the whole slide on a phone. The text gets smaller, and the layout stays the same as on desktop.

`motion` picks the layout. `"reduced"` gives the static reading layout on any screen, where each page shows its final state at its own height. By default it follows the system's reduced-motion setting. On a portrait screen, animated pages take the height of their slides, and the next page sits directly below the one being stepped through.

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

Marks made with the star in the navigator last for the current playback. Reloading or restarting clears them. To add the same marks to your own deck, use `SlideMarksProvider`, `SlideMarkControls`, and `SlideMarkNavigator` as the deck's `Provider`, `Controls`, and `Navigator`.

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

The console has no sign-in of its own. Pass anything your app needs, such as a sign-out form, as `header`. `panels` places extra panels beside the notes, such as the chapter switches in `immerslides/admin`. `onCueChange` runs whenever the console's slide or step changes.

## Optional slide components

The slide kit and the phone chat are optional. Neither needs a server, and neither is part of the main entry.

```tsx
import { Card, Flow, Node } from 'immerslides/kit';
import 'immerslides/kit/styles.css';
import { DiscussionChat, PhoneChat } from 'immerslides/phone';
import 'immerslides/phone/styles.css';
```

The kit has basic slide parts: `Flow`, `Node`, `Arrow`, `Card`, `Tag`, `Caption`, `Ext`, `Roll`, and `Reveal`. The phone styles use the kit's appear animation, so import both stylesheets when you use the phone.

`PhoneChat` shows a chat with a `title`, the `incoming` and `outgoing` messages, and how many of each are `revealed`. `DiscussionChat` shows a discussion as a chat: the questions come first, and each answer appears on its own step.

## Optional live packages

Three optional packages add live features on Cloudflare: chapter switches, a live presenter room, and a console hosted in your Worker. A deck works without them, and installing `immerslides` does not install their dependencies.

- `immerslides/flagship`: chapter switches on [Cloudflare Flagship](https://developers.cloudflare.com/flagship/), one boolean flag per chapter. `visibleDeck` hides closed chapters. `GatedPlayer` and `GatedSite` render the deck without them, and move a viewer off a slide that was just hidden. `useChapterFlags` reads the flags on the audience page. The server helpers (`chapterFlagsResponse`, `listChapterFlags`, `setChapterFlag`) and `setupChapterFlags` read, switch, and create the flags.
- `immerslides/durable-objects` (and `immerslides/durable-objects/room` for the Durable Object class `PresenterRoom`): the console's current slide and the follow switch. `PresenterFollow` locks the audience to the presenter's slide while the switch is on. `usePresenterRoom` reads the room, and `presenterRoomUrl` builds its WebSocket address.
- `immerslides/admin` (`PresenterAdminConsole`, `PresenterConsoleButton`, `ChapterSwitches`) and `immerslides/admin/server` (`presenterAdmin`, the Worker side): the console, with login and tokens from [@dytsou/pattern](https://www.npmjs.com/package/@dytsou/pattern). Only an owner token can turn the follow switch on. While it is on, the chapter switches are hidden, because the audience is following the presenter. The console's text follows its `locale`.

These are optional peer dependencies. Install only what the subpaths you use need:

```sh
pnpm add @dytsou/pattern hono   # immerslides/admin/server
pnpm add -D @cloudflare/workers-types   # typings for immerslides/durable-objects/room
```

npm downloads the whole package, so the feature code comes with it. What is avoided is their dependencies. To keep the console's audience button and its `P` shortcut, turn the built-in presenter off with `presenter: false` on the deck.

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

| Symptom                                                                                                  | What to check                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The slides have no layout or colors.                                                                     | The entry file must import `immerslides/styles.css`.                                                                                                                                                                                                                                                                                                                           |
| Code appears as plain text for a moment.                                                                 | Highlighting loads a language the first time it is needed. This is expected. For server rendering, await `preloadCodeLanguages([...])` before rendering, and call it with the same languages on the client before hydrating.                                                                                                                                                   |
| The presenter window does not open.                                                                      | Allow pop-ups for the site. The player shows a message when the browser blocks the window.                                                                                                                                                                                                                                                                                     |
| The console does not follow the audience.                                                                | Both pages must use the same `channel` name, and both must be open in the same browser.                                                                                                                                                                                                                                                                                        |
| Saved progress lands on the wrong step after you edit slides.                                            | Increase `version` when you change slides or steps. Start over with `fresh`, or restart from the help dialog.                                                                                                                                                                                                                                                                  |
| Install or dev server fails with a Node version error.                                                   | Use Node.js 26 or later (see `.nvmrc`).                                                                                                                                                                                                                                                                                                                                        |
| `pnpm build` fails with `Unable to resolve @typescript/typescript-darwin-arm64` on an Apple Silicon Mac. | The pnpm binary is x64, running under Rosetta, so it installs only the x64 TypeScript compiler. Projects created with `1.0.0-beta-8` or later include a `pnpm-workspace.yaml` that fixes this. For an older project, add a `pnpm-workspace.yaml` with `supportedArchitectures` listing `x64` and `arm64` under `cpu`, or delete `node_modules` and install with an arm64 pnpm. |
| `@beta` installs an older version than the one npm lists.                                                | pnpm skips versions published less than 24 hours ago when it resolves a tag. Install the exact version, for example `pnpm dlx immerslides@1.0.0-beta-8 create my-presentation`, or wait a day. To skip the check for one command, add `--config.minimumReleaseAge=0`.                                                                                                          |

If a page fails with `Cannot read properties of null (reading 'useContext')` or an invalid hook call, the page has two copies of React. This happens when the package resolves its own React, for example when it is linked from a local checkout. Add `resolve: { dedupe: ['react', 'react-dom'] }` to the Vite config so both use one copy.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for local development, the tests, the pull request workflow, and the release process.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
