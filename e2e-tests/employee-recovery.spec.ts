import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('Obnova hesla přijme požadavek bez zveřejnění existence účtu', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Zapomněli jste heslo?' }).click();
  await expect(page.getByRole('heading', { name: 'Obnova hesla' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Pracovní e-mail' }).fill(`obnova-${randomUUID()}@example.com`);
  await page.getByRole('button', { name: 'Poslat odkaz pro obnovu' }).click();
  await expect(page.getByRole('status')).toContainText('Pokud účet existuje', { timeout: 12000 });
});
