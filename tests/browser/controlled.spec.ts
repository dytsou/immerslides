import { expect, type Page, test } from '@playwright/test';

const current = (page: Page) =>
  page.locator('.page-incoming > .stage-viewport > .immerslides-slide');

test('a controlled player ignores keys and does not write the URL', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=controlled');
  await expect(current(page)).toHaveAttribute('data-slide', 'code');
  const before = page.url();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await page.keyboard.press('PageDown');
  await expect(current(page)).toHaveAttribute('data-slide', 'code');
  expect(page.url()).toBe(before);
});

test('a controlled player moves when its cue changes, and still leaves the URL alone', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=controlled');
  await expect(current(page)).toHaveAttribute('data-slide', 'code');
  const before = page.url();
  await page.click('#go-integration');
  await expect(current(page)).toHaveAttribute('data-slide', 'integration');
  expect(page.url()).toBe(before);
});

test('an uncontrolled player still moves with keys and writes the URL', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=free');
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\//);
});

test('a follow page shows the room slide, writes the address, and ignores keys', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=follow');
  await expect(current(page)).toHaveAttribute('data-slide', 'integration');
  await expect(page).toHaveURL(
    (url) => decodeURIComponent(url.hash) === '#/把套件與製作流程一起帶走',
  );
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight');
  await expect(current(page)).toHaveAttribute('data-slide', 'integration');
  await expect(page).toHaveURL(
    (url) => decodeURIComponent(url.hash) === '#/把套件與製作流程一起帶走',
  );
});

test('a follow page with no cue yet shows the slide its address names', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=follow-url#/integration');
  await expect(current(page)).toHaveAttribute('data-slide', 'integration');
});

test('a player that leaves controlled mode resumes where the cue left it', async ({
  page,
}) => {
  await page.goto('/controlled/?mode=controlled');
  await expect(current(page)).toHaveAttribute('data-slide', 'code');
  await page.click('#go-free');
  await expect(current(page)).toHaveAttribute('data-slide', 'code');
  await expect.poll(() => new URL(page.url()).hash).not.toBe('');
  const resumed = page.url();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.url()).not.toBe(resumed);
});
