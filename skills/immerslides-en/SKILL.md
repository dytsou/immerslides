---

name: immerslides-en
description: Build, revise, or play a React immersive presentation with immerslides. Use this skill whenever the user mentions immerslides, slides, a deck, a talk or presentation, speaker notes, presenter mode, step-by-step code or flow walkthroughs, a scrolling reading version of a deck, or multilingual slides, even if they never name the package. Also use it for questions about the package's components or for creating a new project with `pnpm dlx immerslides create`.
---

# immerslides

Turn the user's material into a playable, immersive presentation. Build on the package's playback core and slide style. Do not build your own playback progress, navigation, or layout system.

## Before you start

1. Read the project's `package.json`, `src/deck.tsx`, and `src/config.ts`. Keep the existing naming, content order, and the visual requirements the user has set. When editing an existing presentation, change its content directly instead of recreating the project.
2. For a new project, run `pnpm dlx immerslides create <directory>`. The CLI never overwrites a non-empty directory, and it does not install dependencies, so run `pnpm install` afterwards. If the user is testing an unpublished local build, use the tarball they provide instead.
3. Check that the entry file (the starter's `src/mount.tsx`) imports `immerslides/styles.css`. Without that import the player has no layout, which is the most common problem.
4. Use pnpm, at the version pinned by the project's `packageManager` field. Keep `pnpm-lock.yaml`, and do not add a lockfile from another package manager.

## Find the reference you need

| Task                                                            | Read                                        |
| --------------------------------------------------------------- | ------------------------------------------- |
| Write a deck, the public API, multiple languages, starred marks | [authoring.md](references/authoring.md)     |
| Choose features or write a feature overview                     | [features.md](references/features.md)       |
| Walk through code or flows line by line                         | [immersive.md](references/immersive.md)     |
| Free layout, or compose components yourself                     | [composition.md](references/composition.md) |
| Speaker notes, next-slide preview, the presenter console        | [presenter.md](references/presenter.md)     |
| Direct links, outlines, and title navigation                    | [urls.md](references/urls.md)               |
| A scrolling reading version of the same deck                    | [site.md](references/site.md)               |

Import components from the main entry `immerslides`. When a file needs only playback, the site, or the presenter console, use `immerslides/player`, `immerslides/site`, or `immerslides/presenter`. Do not import package internals, and do not copy the original reference site.

## Pacing pages and clicks

- First list the complete point each slide must make, then write the JSX. Keep the original facts and the necessary steps.
- The default is `steps: 1`, so one click shows the next complete slide. Do not split a sentence, an icon, or each flow node into its own click. Viewers feel the rhythm break when every line needs a click.
- A flow slide shows at most three nodes at a time. Carry a longer flow onto a continuation slide, keep the title, and label the continuation clearly.
- Add `steps` only when teaching needs comparison states or code focus, and use a few meaningful sections. `steps` includes the initial state: two visual states use `steps: 2`, with `step` values `0` and `1`.
- Use stable slide IDs. Give slides that will be shared long-term an explicit, unique `slug`.

## Continuing the presentation style

- Use `SlideFrame` as the page frame, and the matching `layout` for the cover and the ending.
- Keep the 1600 × 900 canvas, the white background, blue chapter labels, grey secondary text, large headings, and generous whitespace.
- The starter's typeface is Noto Sans TC, loaded through emfont in `src/styles.css`. Keep it unless the user asks for another font. Noto Sans TC is licensed under the SIL Open Font License 1.1, so keep `public/NotoSansTC-OFL.txt` in the project. If you self-host or modify the font and redistribute it, the same OFL-1.1 terms apply, and a modified version must not use the Reserved Font Name `Source`.
- Use `chapters` for the chapter navigation. For smooth transitions, set `Overlay: ChapterGuide`. Do not keep a separate index of the current chapter.
- For main comparisons, use columns and thin dividers. Avoid wrapping every section in a tinted, rounded card. Choose the layout to fit the content; do not make every page the same three cards.
- Use `Timeline` for flows and `CodeBlock` for code, with `language` set. For line-by-line focus, define steps on meaningful sections and derive the slide's step count from the same array.
- Run timers and other side effects only during real playback. Keep previews static. Custom animation should respect `still` and `reducedMotion`.
- Do not turn numbers, quotations, or results without a source into verified facts.

## Common mistakes

- **The slides have no layout**: the entry file does not import `immerslides/styles.css`. The player's layout and the presentation style both come from that file.
- **One click per flow node**: fine-grained `steps` break the rhythm of the talk. Advance whole slides by default, and add `steps` only for comparison or code focus.
- **Changing the structure without changing `version`**: a viewer's saved progress may point at a step that no longer exists. Increase `version` after you change slides or steps, so saved progress resets safely.
- **Building URLs or step parameters by hand**: use `getSlideHref(deck, id, step)`. It follows the same rules as the player.
- **Keeping a second playback progress**: the player owns playback state. A custom component reads it with `usePlayback()` inside the playback context.
- **Importing package internals**: use the main entry and the entries listed in `package.json`. Internal paths can move between versions.

## Checking the result

- Run `pnpm typecheck` and `pnpm build`. Run `pnpm install` if dependencies are missing. To reproduce with the existing lockfile, use `pnpm install --frozen-lockfile`.
- Play the built output in a browser. Confirm that one click advances a whole slide, and that extra steps appear only on slides where they were planned.
- Check the previous-slide control, the chapter menu, progress restored after a reload, and the keyboard controls.
- Check scaling, text, and chart clipping on desktop and narrow screens. Look at real screenshots instead of judging from a successful build alone.
- Turn on reduced motion and confirm the content is still complete and readable.
- Report the decks you changed, the checks you ran, and anything you have not verified. Publishing an npm package or deploying a site requires the user's explicit instruction.
