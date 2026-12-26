import crypto from "crypto";
import { formatPaise, maskUpi, maskCard, formatCsvCell } from "@/lib/formatters";
import { generatePublicId } from "@/lib/ids";
import {
  canAccessAdmin,
  canManageRefunds,
  canManageCourses,
  canManageOrders,
  canManagePlans,
  canManageTickets,
  canManageUsers,
  canViewAuditLogs,
  canViewFinancialAnalytics,
} from "@/lib/permissions/rbac";
import { isBootstrapAdminEmail } from "@/lib/auth/session";
import { isSafeHttpUrl, isSafeThumbnailUrl } from "@/lib/security/urls";
import { isSameOriginRequest } from "@/lib/security/request-guard";
import { NextRequest } from "next/server";
import { getGoogleAuthUrl } from "@/lib/auth/google";
import {
  DemoSandboxPaymentAdapter,
  getPaymentAdapter,
} from "@/lib/payments/adapter";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { assertLocalSeedDatabase } from "@/lib/db/seed-safety";
import { verifyRazorpaySubscriptionSignature } from "@/lib/payments/razorpay-subscriptions";

async function runAcceptanceTests() {
  console.log("=========================================");
  console.log("🧪 Running Acceptance & Financial Test Suite");
  console.log("=========================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, desc: string) {
    if (condition) {
      console.log(`✓ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${desc}`);
      failed++;
    }
  }

  // 1. Paise Precision Tests
  console.log("--- 1. Paise Precision & Currency Formatting ---");
  assert(formatPaise(499900) === "₹4,999", "499900 paise formats cleanly as ₹4,999");
  assert(formatPaise(499950) === "₹4,999.50", "499950 paise displays decimal paise accurately");
  assert(formatPaise(0) === "₹0", "0 paise formats as ₹0");

  const grossPaise = 499900;
  const taxPaise = Math.round((grossPaise * 18) / 118);
  const netPaise = grossPaise - taxPaise;
  assert(taxPaise === 76256, "18% GST tax portion of ₹4,999 is exactly 76,256 paise (₹762.56)");
  assert(taxPaise + netPaise === grossPaise, "Net + Tax matches Gross without 1-paisa drift");

  // 2. Privacy & Masking Tests
  console.log("\n--- 2. Masking & Sensitive Data Protection ---");
  assert(maskUpi("krishna@okhdfcbank") === "kri***@okhdfcbank", "UPI ID masked properly without exposing personal handle");
  assert(maskCard("4111111111114242") === "•••• 4242", "Card masked with bullet points and last 4 only");
  assert(formatCsvCell("=CMD('calc')") === "'=CMD('calc')", "CSV cell neutralizes formula injection prefix");
  assert(formatCsvCell("+SUM(A1:A2)") === "'+SUM(A1:A2)", "CSV cell neutralizes leading plus sign");

  const orderIdA = generatePublicId("ORD");
  const orderIdB = generatePublicId("ORD");
  assert(/^ORD-\d{4}-[A-F0-9]{8}$/.test(orderIdA) && orderIdA !== orderIdB, "Public ID generator produces unique high-entropy IDs");

  const oauthUrl = new URL(getGoogleAuthUrl("csrf_state_token_123"));
  assert(oauthUrl.searchParams.get("state") === "csrf_state_token_123", "Google OAuth URL includes CSRF state parameter");

  // 3. RBAC Authorization Guards
  console.log("\n--- 3. Server-Side RBAC Permission Matrix ---");
  assert(canAccessAdmin("ADMIN") === true, "ADMIN has admin console access");
  assert(canAccessAdmin("CONTENT_MANAGER") === true, "CONTENT_MANAGER has admin console access");
  assert(canAccessAdmin("LEARNER") === false, "LEARNER is blocked from admin console");
  assert(canAccessAdmin(null) === false, "Unauthenticated user is blocked from admin console");
  assert(canManageRefunds("ADMIN") === true, "Only ADMIN can approve/reject refunds");
  assert(canManageRefunds("CONTENT_MANAGER") === false, "CONTENT_MANAGER cannot approve refunds");
  assert(canManageCourses("CONTENT_MANAGER") === true, "CONTENT_MANAGER can manage courses");
  assert(canViewFinancialAnalytics("ADMIN") === true, "ADMIN can view/export financial analytics");
  assert(canViewFinancialAnalytics("CONTENT_MANAGER") === false, "CONTENT_MANAGER cannot export financial CSV");
  assert(canManageOrders("ADMIN") === true && canManageOrders("CONTENT_MANAGER") === false, "Only ADMIN can manage orders");
  assert(canManageTickets("ADMIN") === true && canManageTickets("CONTENT_MANAGER") === false, "Only ADMIN can manage support tickets");
  assert(canViewAuditLogs("ADMIN") === true && canViewAuditLogs("CONTENT_MANAGER") === false, "Only ADMIN can view audit logs");
  assert(canManagePlans("ADMIN") === true && canManagePlans("CONTENT_MANAGER") === false, "Only ADMIN can manage subscription plans");
  assert(canManageUsers("ADMIN") === true && canManageUsers("CONTENT_MANAGER") === false, "Only ADMIN can manage user roles");

  const prevBootstrap = process.env.ADMIN_BOOTSTRAP_EMAIL;
  process.env.ADMIN_BOOTSTRAP_EMAIL = "founder@example.com";
  assert(isBootstrapAdminEmail("FOUNDER@example.com") === true, "Bootstrap admin email matches case-insensitively");
  assert(isBootstrapAdminEmail("other@example.com") === false, "Bootstrap admin email rejects non-matching email");
  if (prevBootstrap === undefined) delete process.env.ADMIN_BOOTSTRAP_EMAIL;
  else process.env.ADMIN_BOOTSTRAP_EMAIL = prevBootstrap;

  // 4. Sample Seed Database Guard
  console.log("\n--- 4. Sample Seed Database Guard ---");
  let productionSeedBlocked = false;
  try {
    assertLocalSeedDatabase({
      nodeEnv: "production",
      databaseUrl: "postgresql://user:pass@localhost:5432/fi",
    });
  } catch {
    productionSeedBlocked = true;
  }
  assert(productionSeedBlocked, "Sample seed is blocked in production");

  let remoteSeedBlocked = false;
  try {
    assertLocalSeedDatabase({
      nodeEnv: "development",
      databaseUrl: "postgresql://user:pass@db.example.com:5432/fi",
    });
  } catch {
    remoteSeedBlocked = true;
  }
  assert(remoteSeedBlocked, "Sample seed is blocked for remote databases");

  let localSeedAllowed = true;
  try {
    assertLocalSeedDatabase({
      nodeEnv: "development",
      databaseUrl: "postgresql://user:pass@localhost:5432/fi",
    });
  } catch {
    localSeedAllowed = false;
  }
  assert(localSeedAllowed, "Sample seed is allowed for local development databases");

  // 5. Modular Payment Adapter & Signature Verification
  console.log("\n--- 5. Payment Adapter, Signatures & Sandbox Refunds ---");
  const adapter = new DemoSandboxPaymentAdapter("test_hmac_secret");
  const orderResult = await adapter.createOrder({
    orderId: "ORD-TEST-001",
    amountPaise: 499900,
    currency: "INR",
    receipt: "ORD-TEST-001",
  });
  assert(orderResult.sandbox === true, "Sandbox adapter marks order as sandbox");
  assert(orderResult.amountPaise === 499900, "Adapter preserves integer paise precision");

  const validSig = adapter.signDemoPayment(orderResult.providerOrderId, "demo_pay_001");
  const isValid = await adapter.verifyPaymentSignature({
    providerOrderId: orderResult.providerOrderId,
    providerPaymentId: "demo_pay_001",
    signature: validSig,
  });
  assert(isValid === true, "Valid HMAC payment signature passes verification");

  const isInvalid = await adapter.verifyPaymentSignature({
    providerOrderId: orderResult.providerOrderId,
    providerPaymentId: "demo_pay_001",
    signature: "tampered_signature_0000",
  });
  assert(isInvalid === false, "Tampered payment signature is rejected");

  const refundResult = await adapter.initiateRefund({
    providerPaymentId: "demo_pay_001",
    amountPaise: 499900,
    reason: "Duplicate enrolment test",
    idempotencyKey: "idemp_test_key_12345",
  });
  assert(refundResult.status === "COMPLETED", "Sandbox refund returns COMPLETED");
  assert(refundResult.amountPaise === 499900, "Refund settles exact captured paise");

  const previousNodeEnv = process.env.NODE_ENV;
  const previousPaymentProvider = process.env.PAYMENT_PROVIDER;
  const previousRazorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const previousRazorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const previousRazorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  Reflect.set(process.env, "NODE_ENV", "production");
  delete process.env.PAYMENT_PROVIDER;
  let productionProviderRequired = false;
  try {
    getPaymentAdapter();
  } catch {
    productionProviderRequired = true;
  }
  assert(productionProviderRequired, "Production requires an explicit payment provider");

  process.env.PAYMENT_PROVIDER = "DEMO_SANDBOX";
  let productionSandboxBlocked = false;
  try {
    getPaymentAdapter();
  } catch {
    productionSandboxBlocked = true;
  }
  assert(productionSandboxBlocked, "Production blocks the demo payment provider");

  process.env.PAYMENT_PROVIDER = "RAZORPAY";
  process.env.RAZORPAY_KEY_ID = "rzp_test_example";
  const testRazorpaySecret = "test_secret";
  process.env.RAZORPAY_KEY_SECRET = testRazorpaySecret;
  process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret";
  const subscriptionPaymentId = "pay_test123";
  const subscriptionId = "sub_test123";
  const subscriptionSignature = crypto
    .createHmac("sha256", testRazorpaySecret)
    .update(`${subscriptionPaymentId}|${subscriptionId}`)
    .digest("hex");
  assert(
    verifyRazorpaySubscriptionSignature({
      paymentId: subscriptionPaymentId,
      subscriptionId,
      signature: subscriptionSignature,
    }),
    "Valid Razorpay subscription callback signature passes verification"
  );
  assert(
    !verifyRazorpaySubscriptionSignature({
      paymentId: subscriptionPaymentId,
      subscriptionId,
      signature: `${subscriptionSignature.slice(0, -1)}${
        subscriptionSignature.endsWith("0") ? "1" : "0"
      }`,
    }),
    "Tampered Razorpay subscription callback signature is rejected"
  );
  let productionTestCredentialsBlocked = false;
  try {
    getPaymentAdapter();
  } catch {
    productionTestCredentialsBlocked = true;
  }
  assert(productionTestCredentialsBlocked, "Production blocks Razorpay test credentials");

  if (previousNodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Reflect.set(process.env, "NODE_ENV", previousNodeEnv);
  if (previousPaymentProvider === undefined) delete process.env.PAYMENT_PROVIDER;
  else process.env.PAYMENT_PROVIDER = previousPaymentProvider;
  if (previousRazorpayKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
  else process.env.RAZORPAY_KEY_ID = previousRazorpayKeyId;
  if (previousRazorpayKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
  else process.env.RAZORPAY_KEY_SECRET = previousRazorpayKeySecret;
  if (previousRazorpayWebhookSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
  else process.env.RAZORPAY_WEBHOOK_SECRET = previousRazorpayWebhookSecret;

  // 6. Rate Limiter Checks
  console.log("\n--- 6. Security Rate Limiter ---");
  const rlKey = `test_rl_${Date.now()}`;
  const r1 = checkRateLimit(rlKey, 2, 10_000);
  const r2 = checkRateLimit(rlKey, 2, 10_000);
  const r3 = checkRateLimit(rlKey, 2, 10_000);
  assert(r1.allowed === true && r2.allowed === true && r3.allowed === false, "Rate limiter blocks requests past limit");

  // 7. URL Safety Checks
  console.log("\n--- 7. URL & Embed XSS Safety ---");
  assert(isSafeHttpUrl("https://example.com/video.mp4") === true, "HTTPS video URL is allowed");
  assert(isSafeHttpUrl("javascript:alert(1)") === false, "javascript: URL is rejected");
  assert(isSafeThumbnailUrl("/founder.jpg") === true, "Root-relative thumbnail path is allowed");
  assert(isSafeThumbnailUrl("//evil.com/x.png") === false, "Protocol-relative thumbnail path is rejected");

  // 8. Same-Origin CSRF Request Guard
  console.log("\n--- 8. Same-Origin CSRF Protection ---");
  const sameOriginReq = new NextRequest("https://fi.example.com/api/payments/checkout", {
    method: "POST",
    headers: {
      host: "fi.example.com",
      origin: "https://fi.example.com",
    },
  });
  const crossOriginReq = new NextRequest("https://fi.example.com/api/payments/checkout", {
    method: "POST",
    headers: {
      host: "fi.example.com",
      origin: "https://evil.attacker.com",
    },
  });
  const webhookNoOriginReq = new NextRequest("https://fi.example.com/api/webhooks/payment", {
    method: "POST",
    headers: {
      host: "fi.example.com",
    },
  });
  assert(isSameOriginRequest(sameOriginReq) === true, "Same-origin POST request passes guard");
  assert(isSameOriginRequest(crossOriginReq) === false, "Cross-origin POST request is blocked");
  assert(isSameOriginRequest(webhookNoOriginReq) === true, "Server/non-Origin request passes guard");

  console.log(`\n=========================================`);
  console.log(`Acceptance Test Summary: ${passed} Passed, ${failed} Failed`);
  console.log(`=========================================`);

  if (failed > 0) {
    process.exit(1);
  }
}

runAcceptanceTests().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
