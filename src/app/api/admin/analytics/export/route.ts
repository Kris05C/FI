import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canViewFinancialAnalytics } from "@/lib/permissions/rbac";

function csvCell(v: string | number | boolean): string {
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Permission-gated sanitized financial CSV export.
 * Excludes sensitive personal identifiers (emails, UPI IDs, card refs).
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user || !canViewFinancialAnalytics(user.role)) {
    return NextResponse.json({ error: "Forbidden: Admin permission required" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "ANALYTICS_CSV_EXPORT",
      resource: "Order",
      details: JSON.stringify({ rowCount: orders.length }),
    },
  });

  const headers = [
    "public_order_id",
    "item_type",
    "item_title",
    "currency",
    "gross_paise",
    "tax_paise",
    "net_paise",
    "refunded_paise",
    "status",
    "is_demo",
    "created_at",
  ];

  const rows = orders.map((o) =>
    [
      o.publicOrderId,
      o.itemType,
      o.items[0]?.title || "Course/Plan",
      o.currency,
      o.grossAmountPaise,
      o.taxAmountPaise,
      o.netAmountPaise,
      o.refundedAmountPaise,
      o.status,
      o.isDemo,
      o.createdAt.toISOString(),
    ]
      .map(csvCell)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="fi-financial-ledger-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
