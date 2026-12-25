import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManagePlans } from "@/lib/permissions/rbac";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !canManagePlans(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const {
      slug,
      name,
      description,
      monthlyPriceRupees = 0,
      yearlyPriceRupees = 0,
      monthlyQuotaUnits = 100,
      features,
      razorpayMonthlyPlanId,
      razorpayYearlyPlanId,
      popular = false,
      active = true,
    } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

    if (
      typeof slug !== "string" ||
      !/^[a-z0-9-]+$/.test(slug.trim()) ||
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        { error: "Valid slug (lowercase alphanumeric/hyphens), name, and description are required" },
        { status: 400 }
      );
    }

    const cleanSlug = slug.trim().toLowerCase();
    const existing = await prisma.plan.findUnique({ where: { slug: cleanSlug } });
    if (existing) {
      return NextResponse.json(
        { error: `A plan with slug "${cleanSlug}" already exists` },
        { status: 409 }
      );
    }

    const monthlyPaise = Math.max(0, Math.round(Number(monthlyPriceRupees) * 100));
    const yearlyPaise = Math.max(0, Math.round(Number(yearlyPriceRupees) * 100));
    const quota = Math.max(1, Math.round(Number(monthlyQuotaUnits)));

    if (!Number.isFinite(monthlyPaise) || !Number.isFinite(yearlyPaise) || !Number.isFinite(quota)) {
      return NextResponse.json({ error: "Invalid numeric price or quota" }, { status: 400 });
    }

    const featureList = Array.isArray(features)
      ? features.map((f) => String(f).trim()).filter(Boolean)
      : typeof features === "string"
      ? features
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean)
      : [];

    const plan = await prisma.plan.create({
      data: {
        slug: cleanSlug,
        name: name.trim(),
        description: description.trim(),
        monthlyPricePaise: monthlyPaise,
        yearlyPricePaise: yearlyPaise,
        monthlyQuotaUnits: quota,
        featuresJson: JSON.stringify(featureList),
        razorpayMonthlyPlanId:
          typeof razorpayMonthlyPlanId === "string" && razorpayMonthlyPlanId.trim()
            ? razorpayMonthlyPlanId.trim()
            : null,
        razorpayYearlyPlanId:
          typeof razorpayYearlyPlanId === "string" && razorpayYearlyPlanId.trim()
            ? razorpayYearlyPlanId.trim()
            : null,
        popular: Boolean(popular),
        active: Boolean(active),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "PLAN_UPDATE",
        resource: "Plan",
        targetId: plan.id,
        details: JSON.stringify({ event: "PLAN_CREATE", slug: plan.slug, monthlyPaise, yearlyPaise }),
      },
    });

    return NextResponse.json({ success: true, plan }, { status: 201 });
  } catch (error) {
    console.error("[Admin Plans POST]", error);
    return NextResponse.json({ error: "Failed to create plan" }, { status: 500 });
  }
}
