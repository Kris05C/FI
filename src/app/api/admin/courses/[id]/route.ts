import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { isSafeThumbnailUrl } from "@/lib/security/urls";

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

    const data: Record<string, string | number | boolean | null> = {};
    if (typeof body.published === "boolean") {
      data.published = body.published;
    }
    if (typeof body.title === "string" && body.title.trim()) {
      data.title = body.title.trim();
    }
    if (typeof body.subtitle === "string" && body.subtitle.trim()) {
      data.subtitle = body.subtitle.trim();
    }
    if (typeof body.description === "string" && body.description.trim()) {
      data.description = body.description.trim();
    }
    if (typeof body.category === "string" && body.category.trim()) {
      data.category = body.category.trim();
    }
    if (
      typeof body.level === "string" &&
      ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"].includes(body.level)
    ) {
      data.level = body.level;
    }
    if (typeof body.durationHours === "number" && Number.isFinite(body.durationHours) && body.durationHours >= 1) {
      data.durationHours = Math.round(body.durationHours);
    }
    if (typeof body.thumbnailUrl === "string" && body.thumbnailUrl.trim()) {
      if (!isSafeThumbnailUrl(body.thumbnailUrl)) {
        return NextResponse.json(
          { error: "thumbnailUrl must be a valid http(s) URL or root-relative path" },
          { status: 400 }
        );
      }
      data.thumbnailUrl = body.thumbnailUrl.trim();
    }
    if (typeof body.instructorName === "string" && body.instructorName.trim()) {
      data.instructorName = body.instructorName.trim();
    }
    if (typeof body.instructorRole === "string" && body.instructorRole.trim()) {
      data.instructorRole = body.instructorRole.trim();
    }
    if (body.instructorBio !== undefined) {
      data.instructorBio =
        typeof body.instructorBio === "string" && body.instructorBio.trim()
          ? body.instructorBio.trim()
          : null;
    }
    if (typeof body.priceRupees === "number" && Number.isFinite(body.priceRupees) && body.priceRupees >= 0) {
      data.pricePaise = Math.round(body.priceRupees * 100);
    }
    if (typeof body.originalPriceRupees === "number" && Number.isFinite(body.originalPriceRupees) && body.originalPriceRupees >= 0) {
      data.originalPricePaise = Math.round(body.originalPriceRupees * 100);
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
