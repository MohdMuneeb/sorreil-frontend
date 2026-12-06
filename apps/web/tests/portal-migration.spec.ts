import { expect, test, type Page } from '@playwright/test';

test.use({ actionTimeout: 15_000 });

const expectPortal = expect.configure({ timeout: 45_000 });

const email = 'migration@example.test';
const password = 'Customer@123';
const tracking = 'MIGRATION-12345';

test('JWT sessions restore by role and an expired admin session leaves the customer signed in', async ({ page }) => {
  const customer = { userId: 'fixture-customer', email: 'customer@example.test', role: 'customer', token: 'fixture-customer-token' };
  const admin = { userId: 'fixture-admin', email: 'admin@example.test', role: 'admin', token: 'fixture-admin-token' };
  let adminExpired = false;

  await page.route(/^https?:\/\/[^/]+\/api(?:\/v1)?\//, async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const bearer = request.headers().authorization;
    if (path.endsWith('/auth/login')) {
      await route.fulfill({ json: request.postDataJSON().email === admin.email ? admin : customer });
      return;
    }
    if (path.endsWith('/auth/session')) {
      if (bearer === 'Bearer ' + customer.token) {
        await route.fulfill({ json: customer });
      } else if (bearer === 'Bearer ' + admin.token && !adminExpired) {
        await route.fulfill({ json: admin });
      } else {
        await route.fulfill({ status: 401, json: { message: 'Invalid or expired session.' } });
      }
      return;
    }
    if (path.endsWith('/admin/customers') && bearer === 'Bearer ' + admin.token) {
      await route.fulfill({ json: [] });
      return;
    }
    await route.fulfill({ status: 403, json: { message: 'Restricted integration fixture.' } });
  });

  await page.goto('/login');
  await login(page, customer.email, 'Fixture-only-123');
  await expectPortal(page).toHaveURL(/\/customer\/dashboard$/);
  await page.goto('/admin/login');
  await login(page, admin.email, 'Fixture-only-123');
  await expectPortal(page).toHaveURL(/\/admin\/dashboard$/);

  await page.goto('/admin/customers');
  await expectPortal(page.getByRole('heading', { name: 'Customers', exact: true })).toBeVisible();
  adminExpired = true;
  await page.reload();
  await expectPortal(page).toHaveURL(/\/admin\/login$/);

  await page.goto('/customer/dashboard');
  await expectPortal(page.getByRole('alert').filter({ hasText: 'Restricted integration fixture.' })).toBeVisible();
  await expectPortal(page).toHaveURL(/\/customer\/dashboard$/);
});

async function login(page: Page, account: string, secret: string) {
  await page.getByLabel('Email address').fill(account);
  await page.getByLabel('Password', { exact: true }).fill(secret);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}

async function register(page: Page) {
  await page.goto('/signup');
  for (const [name, value] of Object.entries({
    firstName: 'Portal', lastName: 'Migration', email, phone: '8765550123',
    dateOfBirth: '1990-01-01', trn: '123456789', password, confirmPassword: password,
    addressLine1: '123 Demo Street',
  })) {
    await page.locator(`[name="${name}"]`).fill(value);
  }
  for (const [name, value] of Object.entries({
    parish: 'Kingston', branch: 'Kingston', shippingMethod: 'Air',
  })) {
    await page.locator(`[name="${name}"]`).selectOption(value);
  }
  await page.locator('[name="acceptedTerms"]').check();
  await page.locator('form button[type=submit]').click();
  await expectPortal(page).toHaveURL(/\/verify-email\?customerId=/);
  await page.reload();
  await expectPortal(page.getByText(email, { exact: true })).toBeVisible();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify & Continue' }).click();
  await expectPortal(page).toHaveURL(/\/customer\/dashboard$/);
}

async function visit(page: Page, path: string, heading?: string) {
  expect((await page.goto(path))?.ok(), path).toBe(true);
  await expectPortal(page).toHaveURL(new URL(path, page.url()).href);
  const title = page.getByRole('heading', heading ? { name: heading, exact: true } : {}).first();
  await expectPortal(title, path).toBeVisible();
}

test('customer and admin routes use persistent layouts and isolated demo sessions', async ({ page, context }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/customer/profile');
  await expectPortal(page).toHaveURL(/\/login$/);
  await register(page);
  await page.goto('/login');
  await login(page, email, password);
  await expectPortal(page).toHaveURL(/\/customer\/dashboard$/);

  await page.getByRole('button', { name: 'Keep sidebar open' }).click();
  await page.getByRole('navigation', { name: 'Customer Navigation' })
    .getByRole('link', { name: /Smart Mailbox/ }).click();
  await expectPortal(page).toHaveURL(/\/customer\/mailbox$/);
  await expectPortal(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();

  for (const route of [
    'dashboard', 'pre-alerts', 'pre-alerts/create', 'packages', 'tracking', 'calculator',
    'how-to-shop', 'invoices', 'payments', 'profile', 'support',
  ]) {
    await visit(page, '/customer/' + route);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await visit(page, '/customer/dashboard');
  await expectPortal(page.getByRole('link', { name: 'Packages', exact: true }).filter({ visible: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/admin/dashboard');
  await expectPortal(page).toHaveURL(/\/admin\/login$/);
  const staff = await context.newPage();
  staff.on('pageerror', error => errors.push(error.message));
  await staff.goto('/admin/login');
  await login(staff, 'admin@example.com', 'Admin@123');
  await expectPortal(staff).toHaveURL(/\/admin\/dashboard$/);

  for (const route of [
    'dashboard', 'customers', 'warehouse/pre-alerts', 'warehouse/upcoming-parcels',
    'warehouse/receive', 'warehouse/packages', 'billing/invoices', 'manifests',
    'manifests/create', 'profile', 'search',
  ]) {
    await visit(staff, '/admin/' + route);
  }
  await staff.goto('/customer/dashboard');
  await expectPortal(staff).toHaveURL(/\/login$/);
  await visit(page, '/customer/profile');
  await page.goto('/admin/login');
  await login(page, 'admin@example.com', 'Admin@123');
  await expectPortal(page).toHaveURL(/\/admin\/dashboard$/);
  await visit(page, '/customer/profile');
  await visit(page, '/admin/profile');
  await page.locator('header [data-slot="dropdown-menu-trigger"]').click();
  await page.getByRole('menuitem', { name: 'Logout', exact: true }).click();
  await expectPortal(page).toHaveURL(/\/admin\/login$/);
  await visit(page, '/customer/profile');
  await visit(staff, '/admin/profile');
  expect(errors).toEqual([]);
});

test('mock parcel moves from customer pre-alert through dispatch, invoicing and payment', async ({ page, context }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await register(page);
  await visit(page, '/customer/pre-alerts/create', 'Create Pre-alert');
  await page.locator('select').filter({ has: page.locator('option', { hasText: 'Select retailer' }) }).selectOption('Amazon');
  await page.getByPlaceholder('Enter retailer tracking number').fill(tracking);
  await page.getByPlaceholder(/Men.s shoes/).fill('Demo headphones');
  await page.getByPlaceholder('80.00').fill('80');
  await page.getByLabel('Purchase invoice').setInputFiles({
    name: 'demo-invoice.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 demo invoice'),
  });
  await page.locator('input[value="Air Freight"]').check();
  await page.getByRole('button', { name: 'Submit Pre-alert' }).click();
  await expectPortal(page).toHaveURL(/\/customer\/pre-alerts$/);
  await expectPortal(page.getByText(tracking, { exact: true }).first()).toBeVisible();
  await visit(page, '/customer/dashboard');
  await page.getByRole('button', { name: 'Add Delivery Code' }).click();
  const codeDialog = page.getByRole('dialog', { name: 'Add Delivery Code' });
  await codeDialog.getByLabel(/Select Package/).selectOption({ label: 'Amazon - Demo headphones | ' + tracking });
  await codeDialog.getByLabel(/Delivery Security Code/).fill('654321');
  await codeDialog.getByRole('button', { name: 'Save Delivery Code' }).click();
  await expectPortal(codeDialog.getByRole('heading', { name: 'Delivery Code Saved' })).toBeVisible();
  await codeDialog.getByRole('button', { name: 'Done' }).click();

  const staff = await context.newPage();
  staff.on('pageerror', error => errors.push(error.message));
  staff.on('dialog', dialog => dialog.accept());
  await staff.goto('/admin/login');
  await login(staff, 'admin@example.com', 'Admin@123');
  await expectPortal(staff).toHaveURL(/\/admin\/dashboard$/);
  await visit(staff, '/admin/warehouse/pre-alerts');
  const preAlert = staff.getByRole('row').filter({ hasText: tracking });
  await preAlert.getByRole('button', { name: /^View Details/ }).click();
  const customerDetails = await staff.getByRole('link', { name: 'View Customer Profile' }).getAttribute('href');
  expect(customerDetails).toMatch(/^\/admin\/customers\/CUS-/);
  for (const check of await staff.getByRole('checkbox').all()) await check.check();
  await staff.getByRole('button', { name: 'Accept Pre-alert', exact: true }).click();
  await staff.getByRole('button', { name: 'Confirm Acceptance' }).click();
  await visit(staff, '/admin/warehouse/upcoming-parcels');
  await expectPortal(staff.getByText(tracking, { exact: true }).first()).toBeVisible();
  await visit(staff, '/admin/warehouse/receive');
  await staff.getByLabel('Tracking number or mailbox ID').fill(tracking);
  await staff.getByRole('button', { name: 'Search', exact: true }).click();
  await expectPortal(staff).toHaveURL(/preAlertId=/);
  await expectPortal(staff.getByText('654321', { exact: true })).toBeVisible();
  await staff.locator('#verify').check();
  for (const measure of ['weight', 'length', 'width', 'height']) {
    await staff.locator('#' + measure).fill('4');
  }
  await staff.getByRole('button', { name: 'Confirm Receipt', exact: true }).click();
  await staff.getByRole('dialog').getByRole('button', { name: 'Confirm Receipt' }).click();
  const receipt = staff.getByRole('dialog', { name: 'Package received successfully' });
  await expectPortal(receipt).toBeVisible();
  const packageId = (await receipt.getByText(/^Package ID:/).innerText()).replace('Package ID: ', '');
  const trackingId = (await receipt.getByText(/^Tracking ID:/).innerText()).replace('Tracking ID: ', '');
  await visit(page, '/customer/packages/' + packageId);
  await visit(page, '/customer/packages/' + packageId + '/estimate');
  await visit(page, '/customer/tracking/' + trackingId, 'Shipment Tracking');
  await visit(staff, customerDetails!, 'Portal Migration');

  await visit(staff, '/admin/warehouse/packages');
  await staff.getByRole('button', { name: 'Details for ' + packageId }).click();
  await staff.getByRole('button', { name: 'Mark Ready to Dispatch' }).click();
  await visit(staff, '/admin/manifests/create');
  await staff.getByRole('button', { name: /Generate Air Manifest/i }).click();
  await expectPortal(staff.getByText(/created successfully/)).toBeVisible();
  await staff.getByRole('button', { name: 'Dispatch', exact: true }).click();
  await expectPortal(staff.getByRole('button', { name: 'Dispatch', exact: true })).toHaveCount(0);

  await visit(staff, '/admin/billing/invoices');
  await staff.getByRole('button', { name: 'View Billing Queue' }).click();
  await staff.getByRole('button', { name: 'Simulate Manager Approval' }).click();
  await staff.getByRole('button', { name: 'Create Invoice', exact: true }).click();
  const create = staff.getByRole('dialog', { name: 'Create Invoice' });
  await create.getByRole('combobox').first().selectOption({ label: await create.locator('select option').nth(1).innerText() });
  await create.getByPlaceholder('Enter approved demo rate').fill('155');
  await create.getByRole('checkbox').check();
  await create.getByRole('button', { name: 'Create Draft Invoice' }).click();
  await expectPortal(create).toBeHidden();
  await staff.getByRole('button', { name: 'View', exact: true }).click();
  await staff.getByRole('button', { name: 'Submit for Approval' }).click();
  await staff.getByRole('button', { name: 'Approve & Post (Demo)' }).click();
  await expectPortal(staff.getByRole('button', { name: 'Approve & Post (Demo)' })).toBeHidden();

  await visit(page, '/customer/invoices');
  await page.getByRole('button', { name: 'Pay Now', exact: true }).filter({ visible: true }).click();
  const payment = page.getByRole('dialog', { name: 'Pay Invoice' });
  await payment.getByRole('button', { name: /^Pay JMD/ }).click();
  await expectPortal(page.getByRole('dialog', { name: 'Payment Successful' })).toBeVisible();
  await visit(staff, '/admin/billing/invoices');
  await expectPortal(staff.getByRole('row').getByText('Paid', { exact: true }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('business signup verifies the contact and keeps business details', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/signup');
  await page.getByRole('button', { name: /business/i }).click();
  for (const [name, value] of Object.entries({
    businessName: 'Demo Imports', businessRegistration: 'DEMO-001',
    primaryContactName: 'Business Tester', primaryContactEmail: 'business@example.test',
    primaryContactPhone: '8765550124', businessEmail: 'billing@example.test',
    billingContactName: 'Business Tester', billingContactEmail: 'billing@example.test',
    businessPhone: '8765550124', addressLine1: '22 Demo Street',
    password, confirmPassword: password,
  })) {
    await page.locator(`[name="${name}"]`).fill(value);
  }
  await page.locator('[name="parish"]').selectOption('Kingston');
  await page.locator('[name="branch"]').selectOption('Kingston');
  await page.locator('[name="shippingMethod"]').selectOption('Sea');
  await page.locator('[name="acceptedTerms"]').check();
  await page.locator('form button[type=submit]').click();
  await expectPortal(page).toHaveURL(/\/verify-email\?customerId=/);
  await page.getByLabel('Verification code').fill('000000');
  await page.getByRole('button', { name: 'Verify & Continue' }).click();
  await expectPortal(page.getByText('Invalid demo verification code.', { exact: true })).toBeVisible();
  await page.getByLabel('Verification code').fill('123456');
  await page.getByRole('button', { name: 'Verify & Continue' }).click();
  await expectPortal(page).toHaveURL(/\/customer\/dashboard$/);
  await visit(page, '/customer/profile');
  await expectPortal(page.getByText('Demo Imports', { exact: true }).first()).toBeVisible();
});

test('admin hostname rewrites clean URLs and keeps mobile navigation on the host', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://admin.localhost:3000/admin/dashboard');
  await expectPortal(page).toHaveURL('http://admin.localhost:3000/login');
  await login(page, 'admin@example.com', 'Admin@123');
  await expectPortal(page).toHaveURL('http://admin.localhost:3000/dashboard');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  const navigation = page.getByRole('dialog', { name: 'Admin navigation' });
  const logo = await page.request.get('http://admin.localhost:3000/logo.png');
  expect(logo.headers()['content-type']).toContain('image/png');
  await navigation.getByRole('link', { name: 'Customers', exact: true }).click();
  await expectPortal(page).toHaveURL('http://admin.localhost:3000/customers');
  await expectPortal(navigation).toBeHidden();
  await expectPortal(page.getByRole('heading', { name: 'Customers', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.reload();
  await expectPortal(page.getByRole('heading', { name: 'Customers', exact: true })).toBeVisible();
});
