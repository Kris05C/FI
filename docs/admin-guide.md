# FI Admin Guide

## Admin Console Access
The Admin Console is located at `/admin` and is strictly protected by server-side authorization. Only accounts with role `ADMIN` or `CONTENT_MANAGER` can access administrative routes and API endpoints.

Do not use a seeded development account in a deployed environment. Create a
unique operator account through the sign-up page and grant the `ADMIN` role
through a restricted, audited database operation. Never publish or reuse
development seed credentials.

## Administrative Capabilities
1. **Course & Curriculum Management (`/admin/courses`)**:
   - Create, edit, and publish technology courses.
   - Reorder modules and lessons, configure previewable lessons, and set pricing in INR paise.
   - Adjust course-specific refund eligibility windows.

2. **AI Plans & Entitlements**:
   - The current application does not include an `/admin/plans` management page.
   - Provision or change production plans only through a reviewed database
     migration or restricted SQL operation until a validated plan editor is
     implemented. Verify prices, quotas, and features before publishing.

3. **Refund Review Flow (`/admin/refunds`)**:
   - Review incoming refund requests with customer notes and usage breakdown.
   - Approve or reject with structured reasons.
   - Execute provider refund actions with idempotency keys.

4. **Financial Reconciliation & Analytics (`/admin/analytics`)**:
   - View financial summaries and export configured reports.
   - All figures calculated at paise precision.
   - Export sanitized financial summaries (no private credentials or raw card data).

5. **Audit Logs (`/admin/audit-logs`)**:
   - View tamper-resistant logs of administrative actions, role modifications, and refund settlements.
