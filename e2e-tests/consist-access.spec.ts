import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 } });

test('Evidence změn souprav nepustí nepřihlášeného uživatele k datům ani ke schválení', async ({ page }) => {
  await page.goto('/');
  const [history] = await Promise.all([
    page.waitForResponse((response) => new URL(response.url()).pathname === '/api/consist/history'),
    page.getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Mimořádné změny souprav' }).click(),
  ]);
  expect(history.status(), 'Stav odpovědi API historie pro nepřihlášeného uživatele').toBe(401);
  await expect(page).toHaveURL(/\/zmeny-souprav$/);
  await expect(page.getByRole('heading', { name: 'Přihlášení k evidenci' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nová změna soupravy' })).toHaveCount(0);
  expect((await page.request.post('/api/consist/approve', { data: { id: '11111111-1111-4111-8111-111111111111' } })).status()).toBe(401);
});
