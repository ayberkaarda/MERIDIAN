import { expect, test } from '@playwright/test';
import { copy } from '../data/copy';

test('opening scene and chapter links follow the mission', async ({ page }) => {
  const renderingErrors: string[] = [];
  page.on('pageerror', (error) => renderingErrors.push(error.message));
  page.on('console', (message) => {
    if (/THREE.WebGLProgram: Shader Error|VALIDATE_STATUS false/.test(message.text())) {
      renderingErrors.push(message.text());
    }
  });
  await page.goto('/');
  await expect(page.locator('canvas[data-earth-ready]')).toHaveCount(1, { timeout: 15000 });
  await expect(page.getByText(copy.preloader.status)).toBeHidden();
  const chapters = page.getByRole('navigation', { name: 'Mission chapters' });
  await page.getByRole('link', { name: copy.hero.cta.label }).click();
  await expect(page).toHaveURL(/#transit$/);
  await expect(page.locator('#transit')).toBeFocused({ timeout: 10000 });
  await expect(page.locator('[data-orbit-label]').first()).toBeVisible();
  if (await chapters.isVisible()) {
    await expect(chapters.getByRole('link', { name: 'TRANSIT' })).toHaveAttribute('aria-current', 'location');
    await chapters.getByRole('link', { name: 'ARRIVAL' }).click();
    await expect(page.locator('#arrival')).toBeFocused({ timeout: 10000 });
    await expect(chapters.getByRole('link', { name: 'ARRIVAL' })).toHaveAttribute('aria-current', 'location');
  }
  expect(renderingErrors).toEqual([]);
});

test('the opening scene stays usable when the Earth atlas fails', async ({ page }) => {
  await page.route('**/textures/earth-*.webp', (request) => request.abort());
  const atlasFailure = page.waitForEvent('requestfailed', (request) => /earth-\d+\.webp$/.test(request.url()));
  await page.goto('/');
  await atlasFailure;
  await expect(page.getByText(copy.preloader.status)).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.hero__stage')).toHaveCSS('background-image', /poster-(earth|phone)\.webp/);
  await page.getByRole('link', { name: copy.hero.cta.label }).click();
  await expect(page.locator('#transit')).toBeFocused({ timeout: 10000 });
});
