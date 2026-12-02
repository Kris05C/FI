# FI — Full-Stack Learning & AI Subscription Platform

> **Founder & CEO**: Krishna Chaurasiya (`chaurasiyakrishn05@gmail.com` • `+91 7559315089`)
> **Brand**: FI

FI is an enterprise-grade, responsive technology-learning and recurring AI-subscription platform built with Next.js 15, TypeScript, Tailwind CSS, Prisma ORM, and modular payment/AI gateways.

---

## Key Features

- **🎓 Comprehensive Course Catalogue**: Topic, difficulty, and price filtering; modular curriculum viewer with interactive preview lessons.
- **⚡ AI Subscriptions & Quota Metering**: Configurable Free, Starter, Pro, and Team tiers with server-side quota tracking and feature gating.
- **💳 Financial Integrity & Paise Precision**: Monetary values strictly stored in integer paise (₹1 = 100 paise).
- **🔄 Auditable Refund Lifecycle**: Separate subscription cancellation and refund state workflows (`requested` → `under_review` → `approved` → `processing` → `refunded` / `rejected`).
- **🛡️ Server-Protected RBAC**: Role-based routing and API guards for `LEARNER`, `CONTENT_MANAGER`, and `ADMIN`.
- **📊 Real-time Admin Console**: Course curriculum editor, refund approval desk, aggregate financial reconciliation, and tamper-resistant audit logs.

---

## Documentation Links

- [Architecture Overview](file:///C:/Projects/FI/docs/architecture.md)
- [Environment Setup Guide](file:///C:/Projects/FI/docs/environment-setup.md)
- [Payments & Webhooks Guide](file:///C:/Projects/FI/docs/payments-and-webhooks.md)
- [Refund Policy Configuration](file:///C:/Projects/FI/docs/refund-policy-configuration.md)
- [Admin Guide](file:///C:/Projects/FI/docs/admin-guide.md)
- [Deployment & Go-Live Checklist](file:///C:/Projects/FI/docs/deployment.md)

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Setup environment**:
   ```bash
   cp .env.example .env
   ```
3. **Database migrations & seed**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. **Start development server**:
   ```bash
   npm run dev
   ```
