# Payments, Subscriptions & Webhook Integration Guide

## Architecture
The FI platform implements a **Modular Payment Gateway Adapter** pattern (`IPaymentAdapter`). This decouples application business logic from specific vendor SDKs, allowing zero-downtime switching between Sandbox Demo, Razorpay, or PhonePe.

```mermaid
sequenceDiagram
    participant Learner as Learner Browser
    participant FIServer as FI Server API
    participant Provider as Payment Gateway (Razorpay/PhonePe)
    participant Webhook as Webhook Listener

    Learner->>FIServer: POST /api/payments/create-order
    FIServer->>Provider: Create Order (Paise precision)
    Provider-->>FIServer: Order ID & Hosted Token
    FIServer-->>Learner: Return Order Data & Public Key
    Learner->>Provider: Checkout Form / UPI Modal
    Provider-->>Learner: Payment Result & Signature
    Learner->>FIServer: POST /api/payments/verify
    FIServer->>FIServer: Verify HMAC SHA-256 Signature
    FIServer-->>Learner: Receipt Confirmation

    Note over Provider,Webhook: Async Webhook Confirmation
    Provider->>Webhook: POST /api/webhooks/payment
    Webhook->>Webhook: Verify Signature & Idempotency Key
    Webhook->>FIServer: Fulfill Enrolment / Activate Subscription
```

## Supported Providers
1. **`DEMO_SANDBOX`**: In-memory and database-recorded simulated payment pipeline for offline development, acceptance testing, and visual review.
2. **`RAZORPAY`**: Full support for Razorpay Orders API, standard checkout modal, and HMAC SHA-256 webhook signature verification.
3. **`PHONEPE`**: Modular adapter interface ready for PhonePe PG Standard V1 / V2 integration.

## Webhook Security Best Practices
- **HMAC Signature Check**: Every inbound webhook payload must have its cryptographic signature validated against the provider secret before processing.
- **Idempotency Record**: All webhook events are logged in the `WebhookEvent` table. Duplicate events with the same `eventId` are acknowledged immediately with HTTP 200 without duplicate database mutations.
- **Amounts Stored in Paise**: All provider payloads are validated for exact amount and currency match against the stored `Order` record.

## Testing Sandbox Webhooks
To simulate a payment captured webhook in local development:
```bash
curl -X POST http://localhost:3000/api/webhooks/payment \
  -H "Content-Type: application/json" \
  -H "x-fi-mock-signature: test_signature" \
  -d '{
    "event": "payment.captured",
    "payload": {
      "payment": {
        "entity": {
          "id": "pay_test_99214",
          "order_id": "ORD-2026-78219",
          "amount": 499900,
          "currency": "INR",
          "status": "captured",
          "method": "upi"
        }
      }
    }
  }'
```
