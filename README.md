# FI — AI Learning & Technology Courses

> **Founder & CEO**: Krishna Chaurasiya<br>
> **Brand**: FI

FI is being developed to offer AI subscriptions and technology-learning courses
for learners adapting to a changing technology landscape. Publish course
materials, plan features, and business claims only after they have been reviewed
and verified.

---

## Key Features

- Course catalog, lesson access, learner progress, and course administration.
- AI provider adapters with server-side subscription quota tracking.
- INR billing stored in integer paise and a Razorpay payment integration.
- Refund request and review workflows, support tickets, and role-based access.

The current implementation uses INR/paise and Razorpay. Global payment,
currency, tax, legal, localization, and data-residency support must be validated
before advertising worldwide availability. AI provider spend budgets are not
enforced by the `AI_MONTHLY_COST_BUDGET_INR` setting.

---

## Documentation Links

- [Architecture Overview](./docs/architecture.md)
- [Environment Setup Guide](./docs/environment-setup.md)
- [Payments & Webhooks Guide](./docs/payments-and-webhooks.md)
- [Refund Policy Configuration](./docs/refund-policy-configuration.md)
- [Admin Guide](./docs/admin-guide.md)
- [Deployment & Go-Live Checklist](./docs/deployment.md)
- [Beginner Go-Live Checklist](./PRODUCTION_GO_LIVE_CHECKLIST.txt)

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Setup environment**:
   On PowerShell, run `Copy-Item .env.example .env`, then configure a local
   PostgreSQL database and a local-only `AUTH_SECRET`. Never put production
   credentials in the repository.
3. **Database migrations & seed**:
   ```bash
   npm.cmd run db:migrate:dev
   npm.cmd run db:seed
   ```
   The seed scripts contain synthetic development data and are blocked for
   production or remote databases. Never run either seed command against a
   hosted database.
4. **Start development server**:
   ```bash
   npm.cmd run dev
   ```
