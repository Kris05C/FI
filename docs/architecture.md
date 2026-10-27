# FI Platform Architecture Overview

## Overview
**FI** is a full-stack technology-learning and recurring AI-subscription platform founded by Krishna Sharma (`chaurasiyakrishn05@gmail.com`). This document details the architectural boundaries, security design, and engineering patterns implemented in the FI platform.

## Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        Browser["Responsive Web App\n(Next.js App Router / React 19)"]
        UI["UI Primitives & Tailwind Tokens\nAccessible WCAG 2.2 AA"]
    end

    subgraph Server ["Server & API Layer"]
        AuthMiddleware["Server RBAC Guards\n(LEARNER, CONTENT_MANAGER, ADMIN)"]
        APIRoutes["Next.js Route Handlers\n(/api/courses, /api/payments, /api/refunds, /api/admin)"]
        Adapters["Service Adapters\n- Payment Adapter (Razorpay/PhonePe/Sandbox)\n- AI Quota & Metering Gateway\n- Audit Logger"]
    end

    subgraph Data ["Persistence Layer"]
        Prisma["Prisma ORM"]
        DB[("Relational Database\nSQLite (Dev) / PostgreSQL (Prod)\nInteger Paise Currency")]
    end

    Browser --> UI
    UI -->|HTTPS / REST| AuthMiddleware
    AuthMiddleware --> APIRoutes
    APIRoutes --> Adapters
    Adapters --> Prisma
    Prisma --> DB
```

## Modular Directory Layout
```
src/
  app/                 # Next.js App Router: public, auth, dashboard, billing, admin, APIs
  components/
    ui/                # Buttons, dialogs, badges, inputs, skeletons, receipt card
    layout/            # Responsive Header, Footer, Dashboard Sidebar, Mobile Nav
    courses/           # Course cards, curriculum viewer, lesson player
    billing/           # Checkout simulation, receipt viewer, refund tracker
    subscriptions/     # Plan cards, usage meter, interval switcher, cancel flow
  features/
    auth/              # Session utilities, password hashing, role verifiers
    courses/           # Course catalogue data access and lesson gating
    learning-progress/ # Progress persistence and completion checks
    ai-subscriptions/  # AI token quota manager and feature flags
    payments/          # Payment adapter interface, order creation, signature checks
    refunds/           # Refund lifecycle state transitions and idempotency
    support/           # Ticket creation and validation
    admin/             # Admin management actions, RBAC enforcement, analytics
  lib/
    db/                # Prisma client singleton
    auth/              # Session, JWT, and cookies
    validation/        # Zod/input validation schemas
    permissions/       # RBAC matrix and role checkers
    payments/          # Modular payment gateway abstraction
    email/             # Transactional email dispatcher interface
    logging/           # Audit and security event logger
  types/               # TypeScript interfaces and domain models
```

## Key Architectural Principles

1. **Monetary Precision**: All monetary values are strictly represented as 64-bit integers in **paise** (1 INR = 100 paise). Floating-point arithmetic is prohibited.
2. **Strict Server Gating**: Course lessons, media URLs, and administrative APIs verify permissions server-side. No client-side hiding alone constitutes an authorization check.
3. **Idempotency & Replay Protection**: Payment webhooks and refund dispatchers enforce unique idempotency keys (`idempotencyKey`), preventing double-charging or double-refunding.
4. **Synthetic Data Demarcation**: All non-live transactions in development are explicitly flagged with `isDemo: true` and rendered with `DEMO — NOT A REAL TRANSACTION` banners.
5. **Masked References**: Under no circumstances are full card numbers, CVVs, UPI PINs, or raw provider tokens stored or displayed.
