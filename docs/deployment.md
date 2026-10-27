# Production Deployment & Go-Live Checklist

## Deployment Environments
FI can be deployed to Vercel, AWS ECS, Google Cloud Run, or any standard containerized Node.js runtime.

### Recommended Production Stack
- **Web Runtime**: Next.js 15 on Vercel or Node.js Docker Container
- **Database**: Managed PostgreSQL (AWS RDS, Supabase, Neon, or Railway)
- **Object Storage**: AWS S3 / Cloudflare R2 for lesson videos and assets
- **Payment Provider**: Razorpay Live / PhonePe Production Gateway

## Migration from SQLite to PostgreSQL
1. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`.
2. Update `DATABASE_URL` in your production environment:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/fi_production?sslmode=require"
   ```
3. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```

## Production Go-Live Checklist
- [ ] Configure live `AUTH_SECRET` (min 32 bytes).
- [ ] Replace demo payment keys with live merchant credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`).
- [ ] Set `PAYMENT_PROVIDER="RAZORPAY"` (or `"PHONEPE"`).
- [ ] Configure live webhook endpoints in merchant dashboard pointing to `https://your-domain.com/api/webhooks/payment`.
- [ ] Set live AI provider keys (`GEMINI_API_KEY` or `OPENAI_API_KEY`) and verify monthly quota budget guardrails.
- [ ] Review Terms of Service, Privacy Policy, and Refund Policy with legal counsel.
- [ ] Verify SSL/TLS certificates and security headers (CSP, HSTS, X-Frame-Options).
