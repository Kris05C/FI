# Production Deployment & Go-Live Guide

## Current production shape

- **Web runtime:** Next.js on Vercel.
- **Database:** PostgreSQL on Supabase; the application uses integer paise and INR pricing.
- **Payments:** Razorpay is implemented. `DEMO_SANDBOX` is for local development; PhonePe is not implemented.
- **AI:** Gemini and OpenAI adapters are available. `AI_MONTHLY_COST_BUDGET_INR` is not enforced by the application.
- **Support:** Configure a dedicated `SUPPORT_EMAIL` business mailbox and SMTP delivery. Do not use personal founder contact details as application defaults.

This configuration is a practical first release, not evidence of global payment coverage or large-scale capacity. Start in a market supported by the selected payment provider and expand after validating currency, taxes, localization, consumer rules, privacy, and data residency for each region.

## Before deployment

1. Replace or review every sample course, instructor biography, plan description, and demo record. Publish only content and claims that FI can substantiate. Do not publish invented learner testimonials or employment outcomes.
2. Verify each plan's price, quota, and features against working product behavior. Add server-side provider spending limits and alerts before selling AI access; the environment budget variable alone does not cap costs.
3. Have qualified advisers review the Terms, Privacy Policy, Refund Policy, legal operator details, tax treatment, and countries served. The in-app policies are drafts and must not be treated as legal advice.
4. Configure a dedicated support mailbox, SMTP credentials, and the sender address. Test customer acknowledgments and internal support notifications.
5. Review the current worktree and commit only intended changes. Confirm local `.env*` files other than `.env.example` are ignored and contain no committed credentials.

## Recommended deployment sequence

1. Create a Supabase PostgreSQL project. Keep the pooled runtime connection in `DATABASE_URL` and the direct migration connection in `DIRECT_URL`; store both only in local ignored files or hosting secrets.
2. Create a staging database and staging deployment separate from production. Run migrations and test account, course, AI, payment, webhook, support, and refund flows there first.
3. Push the reviewed repository to a private GitHub repository and import it into Vercel. Use the repository root and standard Next.js build settings.
4. Configure Vercel environment variables using `.env.example` as a variable-name reference. Set `NEXT_PUBLIC_APP_URL` to the HTTPS deployment URL. Set `AUTH_SECRET` to a unique random value of at least 32 bytes. Keep all provider, database, SMTP, and signing secrets server-side; never expose them through `NEXT_PUBLIC_*`.
5. Configure `PAYMENT_PROVIDER=RAZORPAY` with Razorpay live credentials only after test-mode course orders, subscription authorizations/charges, cancellations, refunds, and webhooks pass. Production rejects missing providers, demo mode, and Razorpay test credentials.
6. Configure `AI_PROVIDER` and the server-side `AI_API_KEY`. Set spend alerts/limits in the provider and implement an application-side budget before enabling paid AI subscriptions.
7. Deploy the application. Apply committed schema migrations with `npm run db:migrate:deploy` as a controlled release step using the production environment. Do not use `prisma db push` to manage production schema history.
8. **Never run `npm run db:seed` or `npx prisma db seed` against a remote database.** Both scripts contain synthetic plans, courses, accounts, and demo purchases, and now reject production and non-local database URLs. Add reviewed real catalog content through the admin console; recurring plan IDs require a reviewed database update because no plan admin page exists.
9. Create a unique operator account through sign-up, then grant that account `ADMIN` through a restricted, audited operation. Do not use any local seed account.
10. Attach the custom domain in Vercel, configure the DNS records at the registrar, confirm HTTPS works, then set `NEXT_PUBLIC_APP_URL` to the final canonical URL and redeploy.
11. Create matching Razorpay test Plans for each paid catalog plan/interval and store their IDs in the staging `Plan` rows. Configure `https://your-domain.com/api/webhooks/payment` with the subscription lifecycle, payment, and refund events listed in [payments-and-webhooks.md](./payments-and-webhooks.md). Set the matching test webhook secret in Vercel and test valid, invalid, delayed, and duplicate events.
12. Before production, create the equivalent live Razorpay Plans and store their live IDs in the production `Plan` rows only after verifying the exact amount, INR currency, and interval. Never use test Plan IDs with live credentials.
13. Configure Google OAuth only if desired. Set the exact production callback URL to `https://your-domain.com/api/auth/google/callback` in the OAuth provider and use the matching client credentials in Vercel.

## Pre-launch acceptance checks

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` pass on the exact release commit.
- [ ] Production `AUTH_SECRET` is unique, strong, and not an example value.
- [ ] Database URLs point to the intended production project; automated backups are enabled and a restore has been tested.
- [ ] Only real, reviewed courses/plans are published. Verify lesson access, pricing, prerequisites, project materials, and update dates.
- [ ] Sign-up, sign-in, session expiry, sign-out, learner/admin authorization, password recovery, and account deletion/privacy handling have been exercised.
- [ ] SMTP delivery works for both customer messages and internal `SUPPORT_EMAIL` alerts. The public support address is a business alias, not a founder's personal inbox.
- [ ] Razorpay test-mode course purchases and recurring subscriptions pass in staging: signature verification, first-charge activation, renewals, failed-charge access blocking, cancellation at period end, receipts, idempotent/delayed webhooks, and refunds.
- [ ] AI usage metering and quota exhaustion work; provider billing alerts and application-side spend controls are verified.
- [ ] Health endpoint, error logging, uptime monitoring, and incident contact process are configured.
- [ ] Terms, Privacy, Refund, business identity, and tax disclosures have been reviewed by qualified advisers for every launch market.
- [ ] Mobile, keyboard navigation, accessibility, and supported browser behavior have been checked.

## Growth and scaling

The current rate limiter is an in-memory map, so multiple serverless instances do not share counters. Before scaling traffic, move rate limiting (and any shared cache) to a managed shared store such as Redis. Measure database query latency and connection use, then add indexes or capacity based on evidence. Add object storage/CDN for course media before hosting large video libraries. Consider read replicas or multi-region architecture only after measuring load and reviewing consistency, latency, cost, and data-residency requirements.

Do not announce worldwide availability until payment methods, currency handling, tax obligations, language support, support coverage, privacy requirements, and regional service performance have been validated for those countries.
