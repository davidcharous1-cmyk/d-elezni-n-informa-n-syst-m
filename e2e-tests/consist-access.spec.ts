import { test, expect } from '@playwright/test';

test('Evidence změn souprav nepustí nepřihlášeného uživatele k datům ani ke schválení', async ({ page }) => {
  await page.goto('/zmeny-souprav');
  await expect(page).toHaveURL(/\/auth\/prihlaseni$/);
  await expect(page.getByRole('heading', { name: 'Přihlášení zaměstnance' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nová změna soupravy' })).toHaveCount(0);
  expect((await page.request.get('/api/consist/history')).status()).toBe(401);
  expect((await page.request.post('/api/consist/approve', { data: { id: '11111111-1111-4111-8111-111111111111' } })).status()).toBe(401);
});
