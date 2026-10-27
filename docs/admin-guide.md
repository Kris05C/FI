# FI Admin Guide

## Admin Console Access
The Admin Console is located at `/admin` and is strictly protected by server-side authorization. Only accounts with role `ADMIN` or `CONTENT_MANAGER` can access administrative routes and API endpoints.

Default seeded administrator:
- **Email**: `chaurasiyakrishn05@gmail.com`
- **Role**: `ADMIN`
- **Password**: `Password123!`

## Administrative Capabilities
1. **Course & Curriculum Management (`/admin/courses`)**:
   - Create, edit, and publish technology courses.
   - Reorder modules and lessons, configure previewable lessons, and set pricing in INR paise.
   - Adjust course-specific refund eligibility windows.

2. **AI Plans & Entitlement Configuration (`/admin/plans`)**:
   - Manage monthly and yearly pricing for Free, Starter, Pro, and Team tiers.
   - Set monthly quota thresholds and feature flags.

3. **Refund Review Flow (`/admin/refunds`)**:
   - Review incoming refund requests with customer notes and usage breakdown.
   - Approve or reject with structured reasons.
   - Execute provider refund actions in sandbox/production with idempotency keys.

4. **Financial Reconciliation & Analytics (`/admin/analytics`)**:
   - View gross sales, GST tax reserves, provider processing fees, refunded capital, and net retained proceeds.
   - All figures calculated at paise precision.
   - Export sanitized financial summaries (no private credentials or raw card data).

5. **Audit Logs (`/admin/audit-logs`)**:
   - View tamper-resistant logs of administrative actions, role modifications, and refund settlements.
