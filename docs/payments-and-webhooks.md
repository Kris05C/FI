# Payments, Subscriptions & Webhook Integration Guide

## Architecture
The FI platform implements a **Modular Payment Gateway Adapter** pattern (`IPaymentAdapter`). This decouples application business logic from vendor SDKs and supports Razorpay or a future PhonePe adapter.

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
1. **`RAZORPAY`**: Razorpay Orders API, checkout modal, HMAC SHA-256 payment verification, and signed webhook processing.
2. **`PHONEPE`**: Modular adapter interface reserved for a future PhonePe PG integration.

## Webhook Security Best Practices
- **HMAC Signature Check**: Every inbound webhook payload must have its cryptographic signature validated against the provider secret before processing.
- **Idempotency Record**: All webhook events are logged in the `WebhookEvent` table. Duplicate events with the same `eventId` are acknowledged immediately with HTTP 200 without duplicate database mutations.
- **Amounts Stored in Paise**: Provider payload amounts must match the stored `Order` record in integer paise.
```
