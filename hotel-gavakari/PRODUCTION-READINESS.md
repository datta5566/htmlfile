# Hotel Gavakari — Production Readiness Plan

## Current verified state
- Static HTML/CSS/vanilla JavaScript frontend exists in `hotel-gavakari/`.
- GitHub repository `datta5566/htmlfile` is public.
- GitHub Actions workflow `Deploy Hotel Gavakari Demo` completed successfully for its initial run.
- Current app uses browser Local Storage and illustrative sample data. It is a demonstration only.

## Production status
NOT PRODUCTION READY. Do not use this static demo to accept real customer orders, store real customer data, collect payments, or run restaurant operations.

## Required production architecture
- Frontend: HTML, CSS and JavaScript (can remain framework-free).
- Backend: Supabase/PostgreSQL with authenticated server-side operations.
- Authentication: Owner, Manager, Cashier, Kitchen, Waiter roles; server-enforced role authorization.
- Data: restaurant settings, tables, QR sessions, customers, menu, variants, orders, order items, order status history, invoices, payments, inventory, recipes, suppliers, purchases, expenses, staff and audit logs.
- Realtime: order and kitchen status updates across devices.
- Storage: controlled access for menu images and invoices/reports.
- Server-side functions: secure order creation, tax calculation, payment verification/webhooks, stock movements and privileged operations.
- Backups, monitoring, error logging, rate limits and recovery procedures.

## Production blockers to resolve
1. Confirm business identity, address, contact number, opening hours and operating timezone.
2. Confirm GSTIN and tax rules with the restaurant owner/accountant; do not assume a tax rate.
3. Confirm final menu, prices, variants, add-ons and availability.
4. Confirm table count, table labels and QR ordering rules.
5. Confirm payment provider and obtain merchant credentials securely; verify payments only server-side.
6. Confirm printer make/model and supported connection method for billing and kitchen tickets.
7. Confirm delivery radius, fees, service hours and address/phone validation.
8. Confirm staff accounts, roles and owner/admin recovery process.
9. Configure Supabase project, database migrations, least-privilege RLS policies, server-side secrets and backups.
10. Test mobile/tablet/desktop, concurrent orders, duplicate submissions, payment failures, network loss, authorization boundaries and restore procedures.

## Release gates
- Phase 1: public static demo, with sample data clearly labelled.
- Phase 2: backend, database, authentication, role permissions and realtime order flow.
- Phase 3: menu, table QR, POS, kitchen, inventory and reporting integration.
- Phase 4: payment, GST/invoice, printer and delivery integrations.
- Phase 5: security review, UAT with restaurant staff, backup/restore test and production launch approval.

## Public deployment safety
- Keep only demo data in this static public site.
- Never commit API secrets, service-role keys, passwords, private customer data or payment credentials.
- A public GitHub repository exposes its source code. Keep secrets in server-side environment variables or a secrets manager, never in frontend JavaScript.
