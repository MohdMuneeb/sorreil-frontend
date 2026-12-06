# React portal demo

The migrated React demo uses separate customer and admin sessions. Open both portals on the same origin to share mock parcel records between tabs.

1. Open `/signup`, register a fictional customer with `Customer@123`, and verify with `123456`.
2. In the customer portal, create a pre-alert and attach a fictional retailer invoice. The customer can also add a delivery code while the parcel is eligible.
3. In a second tab on the same origin, open `/admin/login` and sign in with `admin@example.com` / `Admin@123`. Review and accept the pre-alert, find it under Upcoming Parcels, and receive it with verified parcel measurements.
4. Open All Packages, mark the parcel ready to dispatch, then generate and dispatch a manifest. The customer can view the parcel, freight estimate, and tracking details.
5. In Billing & Invoices, open the billing queue and simulate manager approval. Create a draft invoice, submit it for approval, then approve and post it.
6. Return to the customer tab, open Invoices & Payments, and simulate payment. Review the result in both portals.

Registration, shipment, and billing records live in browser local storage. Each role uses its own tab-scoped session key. The optional admin hostname serves the same admin pages at clean URLs. For a shared customer-to-admin workflow, use the customer and admin paths under the same hostname because browser storage is origin-specific.

The React source models Jamaica manager approval in the billing queue. Warehouse street and ZIP require configuration, and the upcoming modules shown in navigation retain their placeholder behavior.
