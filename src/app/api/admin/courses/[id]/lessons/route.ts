import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { isSafeHttpUrl } from "@/lib/security/urls";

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

    const {
      moduleId,
      title,
      durationMinutes = 15,
      previewable = false,
      videoUrl,
      contentMarkdown,
    } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

    if (typeof moduleId !== "string" || !moduleId || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "moduleId and lesson title are required" },
        { status: 400 }
      );
    }

    const mod = await prisma.module.findFirst({
      where: { id: moduleId, courseId },
      include: { lessons: { select: { orderIndex: true } } },
    });
    if (!mod) {
      return NextResponse.json({ error: "Module not found in this course" }, { status: 404 });
    }

    const nextIndex = mod.lessons.reduce((max, l) => Math.max(max, l.orderIndex), 0) + 1;
    const safeDuration = Math.max(1, Math.round(Number(durationMinutes) || 15));

    const cleanVideoUrl =
      typeof videoUrl === "string" && videoUrl.trim() ? videoUrl.trim() : null;
    if (cleanVideoUrl && !isSafeHttpUrl(cleanVideoUrl)) {
      return NextResponse.json(
        { error: "videoUrl must be a valid http:// or https:// URL" },
        { status: 400 }
      );
    }

    const lesson = await prisma.lesson.create({
      data: {
        moduleId,
        title: title.trim(),
        durationMinutes: safeDuration,
        previewable: Boolean(previewable),
        videoUrl: cleanVideoUrl,
        contentMarkdown:
          typeof contentMarkdown === "string" && contentMarkdown.trim()
            ? contentMarkdown.trim()
            : null,
        orderIndex: nextIndex,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Lesson",
        targetId: lesson.id,
        details: JSON.stringify({ event: "LESSON_CREATE", courseId, moduleId, title: lesson.title }),
      },
    });

    return NextResponse.json({ success: true, lesson }, { status: 201 });
  } catch (error) {
    console.error("[Admin Lesson POST]", error);
    return NextResponse.json({ error: "Failed to add lesson" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id: courseId } = await params;
    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const lessonId = typeof body.lessonId === "string" ? body.lessonId : "";
    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const existing = await prisma.lesson.findFirst({
      where: { id: lessonId, module: { courseId } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Lesson not found in this course" }, { status: 404 });
    }

    const data: Record<string, string | number | boolean | null> = {};
    if (typeof body.title === "string" && body.title.trim()) data.title = body.title.trim();
    if (typeof body.durationMinutes === "number" && Number.isFinite(body.durationMinutes) && body.durationMinutes >= 1) {
      data.durationMinutes = Math.round(body.durationMinutes);
    }
    if (typeof body.previewable === "boolean") data.previewable = body.previewable;
    if (body.videoUrl !== undefined) {
      const cleanVideo =
        typeof body.videoUrl === "string" && body.videoUrl.trim() ? body.videoUrl.trim() : null;
      if (cleanVideo && !isSafeHttpUrl(cleanVideo)) {
        return NextResponse.json(
          { error: "videoUrl must be a valid http:// or https:// URL" },
          { status: 400 }
        );
      }
      data.videoUrl = cleanVideo;
    }
    if (body.contentMarkdown !== undefined) {
      data.contentMarkdown =
        typeof body.contentMarkdown === "string" && body.contentMarkdown.trim()
          ? body.contentMarkdown.trim()
          : null;
    }

    const updated = await prisma.lesson.update({
      where: { id: lessonId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Lesson",
        targetId: updated.id,
        details: JSON.stringify({ event: "LESSON_EDIT", courseId, title: updated.title }),
      },
    });

    return NextResponse.json({ success: true, lesson: updated });
  } catch (error) {
    console.error("[Admin Lesson PATCH]", error);
    return NextResponse.json({ error: "Failed to update lesson" }, { status: 500 });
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
    const lessonId = req.nextUrl.searchParams.get("lessonId");
    if (!lessonId) {
      return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
    }

    const existing = await prisma.lesson.findFirst({
      where: { id: lessonId, module: { courseId } },
    });
    if (!existing) {
      return NextResponse.json({ error: "Lesson not found in this course" }, { status: 404 });
    }

    await prisma.lesson.delete({ where: { id: lessonId } });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Lesson",
        targetId: lessonId,
        details: JSON.stringify({ event: "LESSON_DELETE", courseId, title: existing.title }),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Admin Lesson DELETE]", error);
    return NextResponse.json({ error: "Failed to delete lesson" }, { status: 500 });
  }
}
