# Environment Setup & Local Development Guide

## Prerequisites
- **Node.js**: `v20.0.0` or higher (verified with `v24.21.0`)
- **NPM**: `v10.0.0` or higher
- **Git**

## Quick Start Instructions

1. **Clone and Install Dependencies**:
   ```bash
   git clone <repo-url> FI
   cd FI
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   *Note: On Windows PowerShell, use:*
   ```powershell
   Copy-Item .env.example .env
   ```

3. **Configure PostgreSQL & Seed Development Data**:
   Set `DATABASE_URL` and `DIRECT_URL` for your PostgreSQL database in `.env`.
   The production schema uses PostgreSQL; SQLite is no longer supported.
   ```bash
   npm run db:migrate:dev
   npm run db:seed
   ```
   The seed scripts create sample accounts, plans, courses, and demo orders. They
   are restricted to local databases and must never be run against staging or
   production. Sample credentials are for local development only; create a
   unique account and password for each real environment.

4. **Launch the Development Server**:
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000).

## Environment Variables Breakdown

| Variable | Description | Default / Example |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Base application URL | `http://localhost:3000` |
| `NEXT_PUBLIC_BRAND_NAME` | Platform brand name | `FI` |
| `NEXT_PUBLIC_FOUNDER_NAME` | Founder name | `Krishna Chaurasiya` |
| `SUPPORT_EMAIL` | Dedicated business mailbox for support notifications and optional public display | Configure before launch |
| `DATABASE_URL` | PostgreSQL pooled URL used by the app | See local example in `.env.example`; use provider URL in hosting |
| `DIRECT_URL` | PostgreSQL direct URL used for migrations | See local example in `.env.example`; use provider URL in hosting |
| `AUTH_SECRET` | Session secret for signing cookies | 32+ byte string |
| `PAYMENT_PROVIDER` | Active adapter (`RAZORPAY` / `DEMO_SANDBOX` for local only) | `RAZORPAY` |
| `RAZORPAY_KEY_ID` | Merchant Key ID | `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | Merchant secret | `rzp_secret_...` |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook verification secret | `secret_...` |
| `AI_PROVIDER` | Active AI adapter (`GEMINI` / `OPENAI`) | `GEMINI` |
| `AI_API_KEY` | Provider API key (server-side only) | Key string |
| `SMTP_USER` | Authenticated sender mailbox | Your business mailbox |
| `SMTP_PASS` | SMTP credential (server-side only) | Secret |
