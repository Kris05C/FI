# Refund Policy Configuration & Lifecycle Specification

## Overview
At **FI**, subscriptions and course purchases follow an explicit, auditable refund lifecycle. 
**Subscription cancellation** and **refunds** are two separate actions:
- **Subscription Cancellation**: Prevents future renewal charges while preserving access through the end of the current paid billing cycle.
- **Refund**: Reverses captured funds back to the original payment source according to eligibility rules.

## Refund State Machine

```mermaid
stateDiagram-v2
    [*] --> requested : Customer submits request
    requested --> under_review : Support team triages
    under_review --> rejected : Ineligible / Terms violated
    under_review --> approved : Admin approves refund
    approved --> processing : Dispatched to Payment Provider
    processing --> refunded : Provider confirms settlement
    processing --> partially_refunded : Partial settlement
    processing --> failed : Provider rejects transaction
    rejected --> [*]
    refunded --> [*]
    partially_refunded --> [*]
    failed --> under_review : Retry or manual review
```

## Policy Configuration Rules
1. **Course Refund Window**: Defaults to 14 days from date of purchase. If a learner has consumed more than 20% of the lessons or downloaded certificate credentials, eligibility expires automatically unless an exceptional override is granted.
2. **AI Subscription Quotas**: Subscriptions are non-refundable after 48 hours or once more than 10% of monthly AI interaction tokens have been consumed.
3. **Paise Precision & Fee Transparency**:
   - Original Gross Amount
   - Tax Deductions (GST where applicable)
   - Payment Gateway Fee (if contractually retained)
   - Actual Net Refund Credited
   - Never invent or fabricate fees.
4. **Audit Trail**: Every state change records `actorId`, `timestamp`, `reason`, `previousState`, `newState`, and `idempotencyKey` in the `AuditLog` table.
