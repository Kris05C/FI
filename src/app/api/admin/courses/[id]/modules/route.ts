import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: courseId } = await params;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const title = body && typeof body === "object" ? (body as Record<string, unknown>).title : undefined;
    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "Module title is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { modules: { select: { orderIndex: true } } },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const nextIndex =
      course.modules.reduce((max, m) => Math.max(max, m.orderIndex), 0) + 1;

    const created = await prisma.module.create({
      data: {
        courseId,
        title: title.trim(),
        orderIndex: nextIndex,
      },
      include: { lessons: true },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Module",
        targetId: created.id,
        details: JSON.stringify({ event: "MODULE_CREATE", courseId, title: created.title }),
      },
    });

    return NextResponse.json({ success: true, module: created }, { status: 201 });
  } catch (error) {
    console.error("[Admin Module POST]", error);
    return NextResponse.json({ error: "Failed to add module" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: courseId } = await params;
    const moduleId = req.nextUrl.searchParams.get("moduleId");
    if (!moduleId) {
      return NextResponse.json({ error: "moduleId is required" }, { status: 400 });
    }

    const existing = await prisma.module.findFirst({
      where: { id: moduleId, courseId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 });
    }

    await prisma.module.delete({ where: { id: moduleId } });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Module",
        targetId: moduleId,
        details: JSON.stringify({ event: "MODULE_DELETE", courseId, title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Admin Module DELETE]", error);
    return NextResponse.json({ error: "Failed to delete module" }, { status: 500 });
  }
}
