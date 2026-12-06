# App Router portal migration

## Routes

All URLs below use the main host. On the configured admin host, the same admin pages use the suffix after `/admin`. For example, `/admin/billing/invoices` is available at `/billing/invoices` there.

| React path | Next.js URL | Screen or behavior |
| --- | --- | --- |
| `/` | `/` | Existing public homepage |
| `/login` | `/login` | Customer login |
| `/signup` | `/signup` | Personal and business registration |
| `/verify-email` | `/verify-email?customerId=?` | Demo email verification |
| `/admin/login` | `/admin/login` | Admin login |
| `/customer` | `/customer` ? `/customer/dashboard` | Customer landing redirect |
| `/customer/dashboard` | Same | Dashboard |
| `/customer/mailbox` | Same | Smart mailbox |
| `/customer/pre-alerts` | Same | Pre-alerts |
| `/customer/pre-alerts/create` | Same | Create pre-alert |
| `/customer/packages` | Same | Packages |
| `/customer/packages/:id` | `/customer/packages/[id]` | Package details |
| `/customer/packages/:id/estimate` | `/customer/packages/[id]/estimate` | Shipping estimate |
| `/customer/tracking` | Same | Tracking search |
| `/customer/tracking/:trackingNumber` | `/customer/tracking/[trackingNumber]` | Shipment tracking details |
| `/customer/calculator` | Same | Shipping calculator |
| `/customer/how-to-shop` | Same | Shopping and address guide |
| `/customer/invoices` | Same | Invoices and payments |
| `/customer/payments` | Same | Invoices and payments |
| `/customer/profile` | Same | Customer profile |
| `/customer/*` | `/customer/[...section]` | Upcoming module |
| `/admin` | `/admin` ? `/admin/dashboard` | Admin landing redirect |
| `/admin/dashboard` | Same | Admin dashboard |
| `/admin/customers` | Same | Customer directory |
| `/admin/customers/:customerId` | `/admin/customers/[customerId]` | Customer details |
| `/admin/warehouse/pre-alerts` | Same | Incoming pre-alert review |
| `/admin/warehouse/upcoming-parcels` | Same | Upcoming parcels |
| `/admin/warehouse/receive` | Same | Scan and receive |
| `/admin/warehouse/packages` | Same | All packages |
| `/admin/billing/invoices` | Same | Billing and invoices |
| `/admin/manifests` | Same | Manifests and dispatch |
| `/admin/manifests/create` | Same | Manifest screen with package selection |
| `/admin/profile` | Same | Admin profile |
| `/admin/*` | `/admin/[...section]` | Upcoming module |
| React global fallback `*` | Next.js 404 | Public URLs outside the defined routes retain the site's fallback |

Existing public routes are `/about`, `/contact`, `/design-system`, `/disclaimer`, `/faq`, `/forgot-password`, `/how-it-works`, `/privacy`, `/rates`, `/services`, `/shipping-calculator`, `/terms`, and `/track`, plus the homepage at `/`.

| Previous Next.js path | Redirect |
| --- | --- |
| `/dashboard` | `/customer/dashboard` |
| `/customer/packages/new` | `/customer/pre-alerts/create` |
| `/customer/getting-started` | `/customer/how-to-shop` |
| `/customer/shipping-calculator` | `/customer/calculator` |
| `/admin/packages` | `/admin/warehouse/packages` |
| `/admin/scan` | `/admin/warehouse/receive` |
| `/admin/sorting/scan` | `/admin/manifests` |
| `/admin/workflow` | `/admin/warehouse/pre-alerts` |

## Folder structure

- `src/app/(public)` contains the existing public site and its navbar and footer.
- `src/app/(auth)` maps the four migrated auth screens without including a protected shell or the public navbar.
- `src/app/(customer)` and `src/app/(admin)` provide route wrappers and persistent protected layouts. The React screens, headers, and sidebars live under `src/customer`, `src/admin`, and `src/layouts`. The copied auth screens live under `src/public`.
- `src/components/portal-ui` contains the React portal's UI primitives. `src/app/portal.css` scopes portal tokens to the auth and portal layouts and to their Radix overlays.
- `src/api`, `src/mocks`, and `src/types` contain the browser demo adapters, fixtures, and domain types. Customer and admin sessions are separate within each tab. Shipment records are shared with tabs on the same origin.

## Files changed by this migration

Paths are relative to `apps/web`. This inventory is measured against the worktree at the start of the task, including files that had already been copied into the branch.

### Created (46)

- `PORTAL_MIGRATION.md`
- `src/app/(admin)/admin/[...section]/page.tsx`
- `src/app/(admin)/admin/billing/invoices/page.tsx`
- `src/app/(admin)/admin/customers/[customerId]/page.tsx`
- `src/app/(admin)/admin/customers/page.tsx`
- `src/app/(admin)/admin/dashboard/page.tsx`
- `src/app/(admin)/admin/manifests/create/page.tsx`
- `src/app/(admin)/admin/manifests/page.tsx`
- `src/app/(admin)/admin/profile/page.tsx`
- `src/app/(admin)/admin/warehouse/packages/page.tsx`
- `src/app/(admin)/admin/warehouse/pre-alerts/page.tsx`
- `src/app/(admin)/admin/warehouse/receive/page.tsx`
- `src/app/(admin)/admin/warehouse/upcoming-parcels/page.tsx`
- `src/app/(auth)/admin/login/page.tsx`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/signup/page.tsx`
- `src/app/(auth)/verify-email/page.tsx`
- `src/app/(customer)/customer/[...section]/page.tsx`
- `src/app/(customer)/customer/calculator/page.tsx`
- `src/app/(customer)/customer/how-to-shop/page.tsx`
- `src/app/(customer)/customer/packages/[id]/estimate/page.tsx`
- `src/app/(customer)/customer/packages/[id]/page.tsx`
- `src/app/(customer)/customer/payments/page.tsx`
- `src/app/(customer)/customer/pre-alerts/create/page.tsx`
- `src/app/(customer)/customer/pre-alerts/page.tsx`
- `src/app/(customer)/customer/tracking/[trackingNumber]/page.tsx`
- `src/app/(customer)/customer/tracking/page.tsx`
- `src/components/portal-ui/badge.tsx`
- `src/components/portal-ui/button.tsx`
- `src/components/portal-ui/card.tsx`
- `src/components/portal-ui/checkbox.tsx`
- `src/components/portal-ui/dialog.tsx`
- `src/components/portal-ui/dropdown-menu.tsx`
- `src/components/portal-ui/input.tsx`
- `src/components/portal-ui/label.tsx`
- `src/components/portal-ui/select.tsx`
- `src/components/portal-ui/sheet.tsx`
- `src/components/portal-ui/skeleton.tsx`
- `src/components/portal-ui/table.tsx`
- `src/components/portal-ui/tabs.tsx`
- `src/components/portal-ui/textarea.tsx`
- `src/components/shared/AdminLink.tsx`
- `src/components/shared/PortalNavLink.tsx`
- `src/hooks/usePortalSearchParams.ts`
- `src/lib/admin-path.ts`
- `tests/portal-migration.spec.ts`

### Modified (86)

- `src/admin/components/AdminHeader.tsx`
- `src/admin/components/AdminMobileNav.tsx`
- `src/admin/components/AdminSidebar.tsx`
- `src/admin/components/CreateInvoiceDialog.tsx`
- `src/admin/components/CustomerDetailSummary.tsx`
- `src/admin/components/CustomerDetailTabs.tsx`
- `src/admin/components/CustomerSummary.tsx`
- `src/admin/components/CustomersTable.tsx`
- `src/admin/components/InvoiceDetailsDialog.tsx`
- `src/admin/components/InvoiceDetailsDrawer.tsx`
- `src/admin/components/ManifestDetailsTable.tsx`
- `src/admin/components/PreAlertDetailsDrawer.tsx`
- `src/admin/pages/AdminAllPackagesPage.tsx`
- `src/admin/pages/AdminBillingPage.tsx`
- `src/admin/pages/AdminCustomerDetailsPage.tsx`
- `src/admin/pages/AdminCustomersPage.tsx`
- `src/admin/pages/AdminDashboardPage.tsx`
- `src/admin/pages/AdminIncomingPreAlertsPage.tsx`
- `src/admin/pages/AdminInvoicesPage.tsx`
- `src/admin/pages/AdminLoginPage.tsx`
- `src/admin/pages/AdminManifestsPage.tsx`
- `src/admin/pages/AdminPendingPage.tsx`
- `src/admin/pages/AdminProfilePage.tsx`
- `src/admin/pages/AdminReceiveParcelPage.tsx`
- `src/admin/pages/AdminUpcomingParcelsPage.tsx`
- `src/api/auth.api.ts`
- `src/api/deliveryCodes.api.ts`
- `src/app/(admin)/admin/packages/page.tsx`
- `src/app/(admin)/admin/page.tsx`
- `src/app/(admin)/admin/scan/page.tsx`
- `src/app/(admin)/admin/sorting/scan/page.tsx`
- `src/app/(admin)/admin/workflow/page.tsx`
- `src/app/(admin)/layout.tsx`
- `src/app/(customer)/customer/dashboard/page.tsx`
- `src/app/(customer)/customer/getting-started/page.tsx`
- `src/app/(customer)/customer/invoices/page.tsx`
- `src/app/(customer)/customer/mailbox/page.tsx`
- `src/app/(customer)/customer/packages/new/page.tsx`
- `src/app/(customer)/customer/packages/page.tsx`
- `src/app/(customer)/customer/page.tsx`
- `src/app/(customer)/customer/profile/page.tsx`
- `src/app/(customer)/customer/shipping-calculator/page.tsx`
- `src/app/(customer)/dashboard/page.tsx`
- `src/app/(customer)/layout.tsx`
- `src/app/globals.css`
- `src/app/portal.css`
- `src/components/shared/ProtectedRoute.tsx`
- `src/components/shared/UpcomingFeatureDialog.tsx`
- `src/components/shared/payments/PackagePaymentInfo.tsx`
- `src/components/shared/payments/PaymentStatusBadge.tsx`
- `src/customer/components/CustomerHeader.tsx`
- `src/customer/components/CustomerInvoiceDialog.tsx`
- `src/customer/components/CustomerMobileNav.tsx`
- `src/customer/components/CustomerSidebar.tsx`
- `src/customer/components/DeliveryCodeDialog.tsx`
- `src/customer/components/InvoicePaymentDialog.tsx`
- `src/customer/components/PackagesEmptyState.tsx`
- `src/customer/components/PaymentOptions.tsx`
- `src/customer/pages/CreatePreAlertPage.tsx`
- `src/customer/pages/CustomerModulePendingPage.tsx`
- `src/customer/pages/CustomerProfilePage.tsx`
- `src/customer/pages/DashboardPage.tsx`
- `src/customer/pages/HowToShopPage.tsx`
- `src/customer/pages/InvoicesPaymentsPage.tsx`
- `src/customer/pages/MyPackagesPage.tsx`
- `src/customer/pages/PackageDetailsPage.tsx`
- `src/customer/pages/PaymentHistoryPage.tsx`
- `src/customer/pages/PreAlertsPage.tsx`
- `src/customer/pages/RegisteredDashboardPage.tsx`
- `src/customer/pages/ShippingCalculatorPage.tsx`
- `src/customer/pages/ShippingEstimatePage.tsx`
- `src/customer/pages/SmartMailboxPage.tsx`
- `src/customer/pages/TrackingDetailsPage.tsx`
- `src/customer/pages/TrackingPage.tsx`
- `src/layouts/AdminLayout.tsx`
- `src/middleware.ts`
- `src/mocks/WORKFLOW.md`
- `src/public/components/AuthLayout.tsx`
- `src/public/components/BusinessSignupForm.tsx`
- `src/public/components/LoginForm.tsx`
- `src/public/components/PersonalSignupForm.tsx`
- `src/public/login-page.tsx`
- `src/public/signup-page.tsx`
- `src/public/verify-email-page.tsx`
- `tests/m0.spec.ts`
- `tests/public-pages.spec.ts`

### Removed (37)

- `src/app/(admin)/admin/[section]/page.tsx`
- `src/app/(customer)/customer/[section]/page.tsx`
- `src/app/(public)/login/LoginForm.tsx`
- `src/app/(public)/login/page.tsx`
- `src/app/(public)/signup/SignupForm.tsx`
- `src/app/(public)/signup/page.tsx`
- `src/app/(public)/verify-email/VerifyForm.tsx`
- `src/app/(public)/verify-email/page.tsx`
- `src/app/admin/components/AdminHeader.tsx`
- `src/app/admin/components/AdminMobileNav.tsx`
- `src/app/admin/components/AdminSidebar.tsx`
- `src/app/admin/components/CreateInvoiceDialog.tsx`
- `src/app/admin/components/CustomerDetailSummary.tsx`
- `src/app/admin/components/CustomerDetailTabs.tsx`
- `src/app/admin/components/CustomerSummary.tsx`
- `src/app/admin/components/CustomersTable.tsx`
- `src/app/admin/components/InvoiceDetailsDialog.tsx`
- `src/app/admin/components/InvoiceDetailsDrawer.tsx`
- `src/app/admin/components/ManifestDetailsTable.tsx`
- `src/app/admin/components/PreAlertDetailsDrawer.tsx`
- `src/app/admin/components/adminNavigation.ts`
- `src/app/admin/pages/AdminAllPackagesPage.tsx`
- `src/app/admin/pages/AdminBillingPage.tsx`
- `src/app/admin/pages/AdminCustomerDetailsPage.tsx`
- `src/app/admin/pages/AdminCustomersPage.tsx`
- `src/app/admin/pages/AdminDashboardPage.tsx`
- `src/app/admin/pages/AdminIncomingPreAlertsPage.tsx`
- `src/app/admin/pages/AdminInvoicesPage.tsx`
- `src/app/admin/pages/AdminLoginPage.tsx`
- `src/app/admin/pages/AdminManifestsPage.tsx`
- `src/app/admin/pages/AdminPendingPage.tsx`
- `src/app/admin/pages/AdminProfilePage.tsx`
- `src/app/admin/pages/AdminReceiveParcelPage.tsx`
- `src/app/admin/pages/AdminUpcomingParcelsPage.tsx`
- `src/public/components/signup-page.tsx`
- `tests/customer-access.spec.ts`
- `tests/customer-portal.spec.ts`

## Verification

- Workspace `pnpm typecheck` and `pnpm build` passed using the installed dependencies.
- The generated CSS contains the portal-specific palette and animation utilities. It does not add the public site's previously undeclared `bg-card`, `text-foreground`, or `animate-in` utilities.
- All 7 Chromium Playwright tests passed on the development server. Browser coverage includes public navigation, tracking and estimates, personal and business registration, rejection of an invalid verification code, login and logout, desktop and mobile portal navigation, dynamic detail routes, the admin hostname and its logo asset, and role-session isolation.
- A parcel was created with a retailer invoice and delivery code, accepted, received, tracked, estimated, manifested, and dispatched. Staff simulated manager approval, drafted and posted the invoice, and saw the customer payment reflected in billing.

## Demo limits

- The imported React mock simulates Jamaica manager approval. Sorting, handover and the other upcoming modules retain their placeholder behavior.
- Smart Mailbox street and ZIP are unconfigured in the React demo. The retailer-invoice mock stores attachment metadata and does not exercise production file storage.
- Parcel data is shared across tabs on the same origin. The admin hostname has its own browser storage.
- The public `/forgot-password` page was checked for rendering. Its legacy reset flow is separate from the imported demo accounts. Live email, production auth, and real payments were outside the browser tests.
