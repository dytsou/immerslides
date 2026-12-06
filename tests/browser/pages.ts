import { expect, type Locator, type Page } from '@playwright/test';

/* Facts about the deck that the tests read from the page, instead of writing them down. Adding a
   page changes these answers without any test change. */

/** The integration slide, by its title slug. A slide's identity, not its page number. */
export const INTEGRATION = '把套件與製作流程一起帶走';

/** The total number of pages, from the page counter ("/ N"). */
export async function totalPages(page: Page): Promise<number> {
  const text = (await page.locator('.nav-position span').textContent()) ?? '';
  return Number(text.replace(/\D/g, ''));
}

/** The page number of a slide, read by opening its address in another tab, so the caller's page is
    left where it is. */
export async function numberOfSlide(page: Page, slug: string): Promise<number> {
  const probe = await page.context().newPage();
  try {
    await probe.goto(`/#/${slug}`);
    const input = probe.locator('.nav-position input');
    await expect
      .poll(async () => Number(await input.inputValue()))
      .toBeGreaterThan(0);
    return Number(await input.inputValue());
  } finally {
    await probe.close();
  }
}

/** The ids of every page, in the order the navigator's outline lists them (the deck's order). */
export async function outlineSlideIds(page: Page): Promise<string[]> {
  const probe = await page.context().newPage();
  try {
    await probe.goto('/');
    await expect(probe.locator('.presentation-player')).toHaveAttribute(
      'data-ready',
      'true',
    );
    await probe.keyboard.press('o');
    const dialog = probe.getByRole('dialog', {
      name: '章節與投影片',
      exact: true,
    });
    await dialog.getByRole('button', { name: '文字大綱', exact: true }).click();
    return await dialog
      .locator('.slide-list [data-target]')
      .evaluateAll((items) =>
        items.map((item) => item.getAttribute('data-target') ?? ''),
      );
  } finally {
    await probe.close();
  }
}

/** How many pages a chapter holds, when it is the last chapter: every page from its first one on.
    Read from the outline, so the count follows the deck. */
export async function pagesFromGroupStart(
  dialog: Locator,
  group: string,
): Promise<number> {
  const first = dialog
    .getByRole('list', { name: group, exact: true })
    .locator('[data-target]')
    .first();
  const firstId = await first.getAttribute('data-target');
  const ids = await dialog
    .locator('.slide-list [data-target]')
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute('data-target') ?? ''),
    );
  return ids.length - ids.indexOf(firstId ?? '');
}
