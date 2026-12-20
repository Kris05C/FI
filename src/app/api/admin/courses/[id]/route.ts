import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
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

    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const data: Record<string, string | number | boolean> = {};
    if (typeof body.published === "boolean") {
      data.published = body.published;
    }
    if (typeof body.title === "string" && body.title.trim()) {
      data.title = body.title.trim();
    }
    if (typeof body.subtitle === "string" && body.subtitle.trim()) {
      data.subtitle = body.subtitle.trim();
    }
    if (typeof body.priceRupees === "number" && Number.isFinite(body.priceRupees) && body.priceRupees >= 0) {
      data.pricePaise = Math.round(body.priceRupees * 100);
    }
    if (typeof body.refundWindowDays === "number" && Number.isFinite(body.refundWindowDays) && body.refundWindowDays >= 0) {
      data.refundWindowDays = Math.round(body.refundWindowDays);
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updated = await prisma.course.update({
      where: { id },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Course",
        targetId: updated.id,
        details: JSON.stringify({ event: "COURSE_EDIT", changes: data }),
      },
    });

    return NextResponse.json({ success: true, course: updated });
  } catch (error) {
    console.error("[Admin Course PATCH]", error);
    return NextResponse.json({ error: "Failed to update course" }, { status: 500 });
  }
}
