import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManagePlans } from "@/lib/permissions/rbac";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !canManagePlans(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const existing = await prisma.plan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const data: Record<string, string | number | boolean | null> = {};
    if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
    if (typeof body.description === "string" && body.description.trim()) {
      data.description = body.description.trim();
    }
    if (typeof body.monthlyPriceRupees === "number" && Number.isFinite(body.monthlyPriceRupees) && body.monthlyPriceRupees >= 0) {
      data.monthlyPricePaise = Math.round(body.monthlyPriceRupees * 100);
    }
    if (typeof body.yearlyPriceRupees === "number" && Number.isFinite(body.yearlyPriceRupees) && body.yearlyPriceRupees >= 0) {
      data.yearlyPricePaise = Math.round(body.yearlyPriceRupees * 100);
    }
    if (typeof body.monthlyQuotaUnits === "number" && Number.isFinite(body.monthlyQuotaUnits) && body.monthlyQuotaUnits >= 1) {
      data.monthlyQuotaUnits = Math.round(body.monthlyQuotaUnits);
    }
    if (body.razorpayMonthlyPlanId !== undefined) {
      data.razorpayMonthlyPlanId =
        typeof body.razorpayMonthlyPlanId === "string" && body.razorpayMonthlyPlanId.trim()
          ? body.razorpayMonthlyPlanId.trim()
          : null;
    }
    if (body.razorpayYearlyPlanId !== undefined) {
      data.razorpayYearlyPlanId =
        typeof body.razorpayYearlyPlanId === "string" && body.razorpayYearlyPlanId.trim()
          ? body.razorpayYearlyPlanId.trim()
          : null;
    }
    if (typeof body.popular === "boolean") data.popular = body.popular;
    if (typeof body.active === "boolean") data.active = body.active;
    if (Array.isArray(body.features)) {
      data.featuresJson = JSON.stringify(
        body.features.map((f) => String(f).trim()).filter(Boolean)
      );
    } else if (typeof body.features === "string") {
      data.featuresJson = JSON.stringify(
        body.features
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean)
      );
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updated = await prisma.plan.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "PLAN_UPDATE",
        resource: "Plan",
        targetId: updated.id,
        details: JSON.stringify({ event: "PLAN_EDIT", changes: data }),
      },
    });

    return NextResponse.json({ success: true, plan: updated });
  } catch (error) {
    console.error("[Admin Plan PATCH]", error);
    return NextResponse.json({ error: "Failed to update plan" }, { status: 500 });
  }
}
