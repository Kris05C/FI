ALTER TABLE "Plan"
ADD COLUMN "razorpayMonthlyPlanId" TEXT,
ADD COLUMN "razorpayYearlyPlanId" TEXT;

ALTER TABLE "Payment"
ADD COLUMN "providerSubscriptionId" TEXT;

ALTER TABLE "Subscription"
ALTER COLUMN "status" SET DEFAULT 'CREATED',
ADD COLUMN "checkoutLockUserId" TEXT;

CREATE INDEX "Payment_providerSubscriptionId_idx"
ON "Payment"("providerSubscriptionId");

CREATE UNIQUE INDEX "Subscription_checkoutLockUserId_key"
ON "Subscription"("checkoutLockUserId");
