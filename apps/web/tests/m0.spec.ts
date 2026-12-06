import { expect, test } from '@playwright/test';

test('public mobile navigation and design system interactions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: 'Rates' })
    .click();
  await expect(page.getByRole('heading', { name: 'Rates' })).toBeVisible();

  await page.goto('/design-system');
  await page.getByRole('button', { name: 'Submit sample' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Enter a tracking number');
  await page.getByLabel('Tracking number').fill('SRL-100234');
  await page.getByRole('combobox', { name: 'Shipping method' }).click();
  await page.getByRole('option', { name: 'Air', exact: true }).click();
  await page.getByRole('button', { name: 'Submit sample' }).click();
  await expect(page.getByText('Sample form submitted.')).toBeVisible();
  await page.getByRole('button', { name: 'Open dialog' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Confirmed', { exact: true })).toBeVisible();
});
