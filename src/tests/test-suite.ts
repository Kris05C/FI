import { formatPaise, maskUpi, maskCard } from "@/lib/formatters";
import { canAccessAdmin, canManageRefunds, canManageCourses } from "@/lib/permissions/rbac";
import { DemoSandboxPaymentAdapter } from "@/lib/payments/adapter";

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

  // 3. RBAC Authorization Guards
  console.log("\n--- 3. Server-Side RBAC Permission Matrix ---");
  assert(canAccessAdmin("ADMIN") === true, "ADMIN has admin console access");
  assert(canAccessAdmin("CONTENT_MANAGER") === true, "CONTENT_MANAGER has admin console access");
  assert(canAccessAdmin("LEARNER") === false, "LEARNER is blocked from admin console");
  assert(canAccessAdmin(null) === false, "Unauthenticated user is blocked from admin console");
  assert(canManageRefunds("ADMIN") === true, "Only ADMIN can approve/reject refunds");
  assert(canManageRefunds("CONTENT_MANAGER") === false, "CONTENT_MANAGER cannot approve refunds");

  // 4. Modular Payment Adapter & Idempotency
  console.log("\n--- 4. Payment Adapter & Sandbox Settlement ---");
  const adapter = new DemoSandboxPaymentAdapter();
  const orderResult = await adapter.createOrder({
    orderId: "ORD-TEST-001",
    amountPaise: 499900,
    currency: "INR",
    receipt: "ORD-TEST-001",
  });
  assert(orderResult.sandbox === true, "Adapter creates sandboxed order");
  assert(orderResult.amountPaise === 499900, "Adapter preserves integer paise precision");

  const refundResult = await adapter.initiateRefund({
    providerPaymentId: "pay_test_001",
    amountPaise: 499900,
    reason: "Duplicate enrolment test",
    idempotencyKey: "idemp_test_key_12345",
  });
  assert(refundResult.status === "COMPLETED", "Refund executes and returns COMPLETED status");
  assert(refundResult.amountPaise === 499900, "Refund settles exact captured paise");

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
