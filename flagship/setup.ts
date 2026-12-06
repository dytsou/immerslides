/* ───────── Creating the chapter flags ─────────
   Creates the Flagship app and one flag per chapter, with each flag on (so the deck looks the same
   until a chapter is switched off). Safe to run again: existing flags are kept as they are.

   The Cloudflare CLI is passed in, so the caller decides how to run it (for example `npx cf`). It
   takes the CLI's arguments and returns its parsed JSON output, and throws when the command fails. */

export type CloudflareCli = (args: string[]) => unknown;

export type SetupChapterFlagsOptions = {
  cf: CloudflareCli;
  /** The app to create, when `appId` is not given. */
  appName: string;
  /** An existing app to add the missing flags to. */
  appId?: string;
  chapters: readonly { id: string; title: string }[];
  /** Flag key prefix. Default `chapter-`. Keep it equal to the prefix the server uses. */
  prefix?: string;
  log?: (line: string) => void;
};

export type SetupChapterFlagsResult = {
  appId: string;
  created: string[];
  kept: string[];
};

export function setupChapterFlags(
  options: SetupChapterFlagsOptions,
): SetupChapterFlagsResult {
  const {
    cf,
    appName,
    chapters,
    prefix = 'chapter-',
    log = () => {},
  } = options;
  let appId = options.appId;
  if (!appId) {
    const apps = (cf(['flagship', 'apps', 'list']) ?? []) as {
      id: string;
      name: string;
    }[];
    appId = apps.find((app) => app.name === appName)?.id;
    if (appId) log(`using the existing app ${appName}`);
    else {
      appId = (
        cf(['flagship', 'apps', 'create', '--name', appName]) as {
          id: string;
        }
      ).id;
      log(`created the app ${appName}`);
    }
  }
  const app = appId;

  const created: string[] = [];
  const kept: string[] = [];
  for (const [i, chapter] of chapters.entries()) {
    const key = prefix + chapter.id;
    try {
      cf([
        'flagship',
        'apps',
        'flags',
        'create',
        app,
        '--key',
        key,
        '--description',
        `Chapter ${i + 1}: ${chapter.title}. on shows it to the audience, off hides it.`,
        '--variations',
        JSON.stringify({ on: true, off: false }),
        '--default-variation',
        'on',
        '--rules',
        '[]',
        '--enabled',
      ]);
      created.push(key);
      log(`+ ${key}`);
    } catch (error) {
      const stderr = String((error as { stderr?: unknown }).stderr ?? error);
      if (!/409|already exists/i.test(stderr)) throw error;
      kept.push(key);
      log(`= ${key} (already exists)`);
    }
  }
  return { appId: app, created, kept };
}
