import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as main from '../src/index';
import * as player from '../src/player/index';
import * as presenter from '../src/presenter-console/index';
import * as site from '../src/site/index';

/* The public API is a contract. A change to these snapshots changes what users can import: update
   them on purpose, and describe the change in the README (deprecations and migration). Deprecated
   entries still resolve; new code should use the recommended ones. */

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { exports: Record<string, unknown> };

it('lists every entry point, including the deprecated ones', () => {
  expect(Object.keys(pkg.exports).sort()).toMatchInlineSnapshot(`
    [
      ".",
      "./admin",
      "./admin/server",
      "./chapter-guide",
      "./code-block",
      "./code-window",
      "./deck",
      "./durable-objects",
      "./durable-objects/room",
      "./flagship",
      "./flow-connector",
      "./flow-node",
      "./highlighted-code",
      "./kit",
      "./kit/styles.css",
      "./package.json",
      "./phone",
      "./phone/styles.css",
      "./player",
      "./presenter",
      "./presenter-console",
      "./presenter-sync",
      "./site",
      "./slide-frame",
      "./slide-navigator",
      "./slide-preview",
      "./step-description",
      "./styles.css",
      "./styles/base.css",
      "./styles/presenter.css",
      "./styles/site.css",
      "./timeline",
    ]
  `);
});

it('exports the same runtime names from each recommended entry', () => {
  expect({
    main: Object.keys(main).sort(),
    player: Object.keys(player).sort(),
    site: Object.keys(site).sort(),
    presenter: Object.keys(presenter).sort(),
  }).toMatchInlineSnapshot(`
    {
      "main": [
        "ChapterGuide",
        "CodeBlock",
        "CodeWindow",
        "FlowConnector",
        "FlowNode",
        "HighlightedCode",
        "I18nProvider",
        "Player",
        "Site",
        "SiteStory",
        "SlideFrame",
        "SlideMarkControls",
        "SlideMarkNavigator",
        "SlideMarksProvider",
        "SlideNavigator",
        "SlidePreview",
        "StepDescription",
        "Timeline",
        "cueFromHash",
        "defaultLocale",
        "defineDeck",
        "fadeTransition",
        "getSiteHref",
        "getSlideHref",
        "locales",
        "preloadCodeLanguages",
        "useI18n",
        "usePlayback",
        "useReducedMotion",
        "useSlideMarks",
      ],
      "player": [
        "Player",
        "SlideMarkControls",
        "SlideMarkNavigator",
        "SlideMarksProvider",
        "SlideNavigator",
        "SlidePreview",
        "cueFromHash",
        "fadeTransition",
        "getSlideHref",
        "usePlayback",
        "useSlideMarks",
      ],
      "presenter": [
        "PresenterConsole",
        "PresenterSync",
        "stepCue",
      ],
      "site": [
        "Site",
        "SiteStory",
        "getSiteHref",
      ],
    }
  `);
});
