import { expect, test } from '@playwright/test';

test('the starter presenter console on its own route follows the audience page', async ({
  context,
  page,
}) => {
  await page.goto('/slides/#/overview');
  await expect(page.locator('.presentation-player')).toHaveAttribute(
    'data-ready',
    'true',
  );
  const presenter = await context.newPage();
  await presenter.goto('/presenter/');
  const current = presenter.getByRole('region', { name: '目前投影片' });
  const next = presenter.getByRole('region', { name: '下一個畫面' });
  await expect(current.locator('.immerslides-slide')).toHaveAttribute(
    'data-slide',
    'overview',
  );
  await expect(next.locator('.immerslides-slide')).toHaveAttribute(
    'data-slide',
    'layouts',
  );
  await page.keyboard.press('PageDown');
  await expect(current.locator('.immerslides-slide')).toHaveAttribute(
    'data-slide',
    'layouts',
  );
  await expect(next.locator('.immerslides-slide')).toHaveAttribute(
    'data-slide',
    'timeline',
  );
  await expect(presenter.locator('.presenter-header')).toBeVisible();
});
