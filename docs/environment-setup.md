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

3. **Initialize the Database & Seed Demo Data**:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
   This initializes `dev.db` with the platform's seed courses, subscriptions, orders, and accounts:
   - **Admin Account**: `chaurasiyakrishn05@gmail.com` / `Password123!` (Founder: Krishna Chaurasiya)
   - **Learner Account**: `learner@fi.local` / `Password123!`
   - **Content Manager**: `curriculum@fi.local` / `Password123!`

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
| `NEXT_PUBLIC_FOUNDER_EMAIL` | Contact email | `chaurasiyakrishn05@gmail.com` |
| `NEXT_PUBLIC_FOUNDER_PHONE` | Founder phone/contact | `+91 7559315089` |
| `DATABASE_URL` | Relational database connection string | `file:./dev.db` (or PostgreSQL URL) |
| `AUTH_SECRET` | Session secret for signing cookies | 32+ byte string |
| `PAYMENT_PROVIDER` | Active adapter (`RAZORPAY` / `PHONEPe`) | `RAZORPAY` |
| `RAZORPAY_KEY_ID` | Merchant Key ID | `rzp_live_...` |
| `RAZORPAY_KEY_SECRET` | Merchant secret | `rzp_secret_...` |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook verification secret | `secret_...` |
| `AI_PROVIDER` | Active AI adapter (`GEMINI` / `OPENAI`) | `GEMINI` |
| `AI_API_KEY` | Provider API key (server-side only) | Key string |
