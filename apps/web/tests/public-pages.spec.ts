import { expect, test } from '@playwright/test';

test('public links reach separate pages without horizontal scrolling', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Our rates', exact: true }).click();
  await expect(page).toHaveURL(/\/rates$/);
  await page.getByRole('link', { name: 'Open shipping calculator' }).click();
  await expect(page).toHaveURL(/\/shipping-calculator$/);

  for (const route of [
    'track',
    'rates',
    'services',
    'how-it-works',
    'about',
    'faq',
    'contact',
    'login',
    'signup',
    'forgot-password',
    'verify-email',
    'shipping-calculator',
    'terms',
    'privacy',
    'disclaimer',
  ]) {
    const response = await page.goto('/' + route);
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(390);
  }
});

test('tracking opens the protected Customer Portal', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder(/tracking/i).fill('TEST-TRACK-123');
  await page.locator('#track button[type=submit]').click();
  await page.getByRole('link', { name: 'Open tracking in the Customer Portal' }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fcustomer%2Ftracking%2FTEST-TRACK-123$/);
});

test('shipping calculator sends dimensions and displays quote or API failure', async ({ page }) => {
  await page.route('**/shipping/quote', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({
      weight: 2,
      weightUnit: 'lbs',
      length: 12,
      width: 8,
      height: 6,
      dimensionUnit: 'in',
      declaredValue: 120,
      currency: 'USD',
    });
    await route.fulfill({
      json: [{ method: 'sea', actual: 2, volumetric: 4, chargeable: 4, freight: 18, handling: 4, total: 22 }],
    });
  });
  await page.goto('/shipping-calculator');
  await page.getByLabel('Package weight').fill('2');
  await page.getByLabel('Weight unit').selectOption('lb');
  await page.getByLabel('Shipping method').selectOption('Sea');
  await page.getByLabel('Declared value', { exact: false }).fill('120');
  await page.getByLabel('Length (in)').fill('12');
  await page.getByLabel('Width (in)').fill('8');
  await page.getByLabel('Height (in)').fill('6');
  await page.getByRole('button', { name: 'Estimate freight' }).click();
  await expect(page.getByText('Estimated shipping cost: $22.00', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /duty estimator/ })).toBeVisible();

  await page.unroute('**/shipping/quote');
  await page.route('**/shipping/quote', route =>
    route.fulfill({ status: 503, json: { message: 'Quote service unavailable.' } }),
  );
  await page.getByRole('button', { name: 'Estimate freight' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Quote service unavailable.' })).toBeVisible();
});
