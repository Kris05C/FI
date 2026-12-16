# Payments, Subscriptions & Webhook Integration Guide

## Billing model

- Individual course purchases use Razorpay Orders and are verified by the payment callback and signed webhooks.
- Paid AI plans use Razorpay Subscriptions. The server creates the subscription using a configured Razorpay Plan ID; browser callback verification confirms the signature but does **not** grant plan access.
- The signed `subscription.charged` webhook is the source of truth for a successful subscription charge. It updates the billing period and writes an order/payment receipt for each cycle. Access is available only while the local subscription is `ACTIVE` and its current period has not expired.
- A failed charge moves the local subscription to `PAST_DUE`, which blocks AI access. Cancellation is scheduled at the end of the current cycle in Razorpay; canceling is not the same as requesting a refund.

All amounts are stored in INR paise. Before creating a subscription, the server fetches the configured Razorpay Plan and verifies its amount, currency, and interval against the FI catalog price. A mismatch blocks checkout.

## Configure Razorpay plans

1. Enable Subscriptions in both Razorpay test and live modes.
2. Create one Razorpay Plan for each paid FI catalog plan and interval (monthly/yearly), using the exact displayed INR amount.
3. Store the corresponding plan IDs in `Plan.razorpayMonthlyPlanId` and `Plan.razorpayYearlyPlanId` in the matching database. Test and live IDs belong to separate Razorpay modes and must not be mixed.
4. The current app has no plan administration screen; have an authorized operator update these IDs through a reviewed database change. Do not copy real plan IDs into seed data or source control.
5. Razorpay subscriptions have a maximum duration of 100 years. FI requests 1,200 monthly cycles or 100 yearly cycles; customers can cancel earlier.

## Checkout, verification, and lifecycle

Course checkout creates a Razorpay Order and a local pending order. After the callback, `/api/payments/verify` verifies the HMAC using the stored provider order. For recurring plans, `/api/payments/checkout` creates a Razorpay Subscription and the browser opens Checkout with its `subscription_id`. `/api/subscriptions/verify` verifies the HMAC over `payment_id|server-stored subscription_id`; the browser-provided subscription ID is only used to locate the user's already-owned local record.

The callback represents authorization, not definitive access. The subscription becomes locally active only after a signed charge webhook. Webhook event IDs are persisted for retry idempotency, and subscription cycle orders use the provider payment ID as a deterministic order reference so duplicate deliveries do not create duplicate receipts.

## Webhook configuration

Configure `https://<your-domain>/api/webhooks/payment` and the matching `RAZORPAY_WEBHOOK_SECRET`. Enable:

- `payment.captured`
- `payment.failed`
- `refund.processed`
- `subscription.authenticated`
- `subscription.activated`
- `subscription.charged`
- `subscription.pending`
- `subscription.halted`
- `subscription.cancelled`
- `subscription.completed`
- `subscription.paused`
- `subscription.resumed`
- `subscription.updated`

Test valid and invalid signatures, duplicate events, charge amount mismatches, failed charges, renewals, cancellations, refunds, and delayed webhook delivery in test mode before going live. Monitor webhook failures; an unknown subscription or a charge that does not match the catalog deliberately returns an error for investigation/retry rather than granting access.

## Availability

The integration currently supports INR only. Razorpay documents Subscription availability in India, Malaysia, Singapore, and the United States; merchant eligibility, payment methods, mandates, currency, and applicable law still need confirmation. PhonePe and worldwide multi-currency checkout are not implemented.
