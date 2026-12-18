import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, lessonId, completed } = await req.json();

    if (!courseId || !lessonId) {
      return NextResponse.json(
        { error: "courseId and lessonId are required" },
        { status: 400 }
      );
    }

    // 1. Verify enrolment
    const enrolment = await prisma.enrolment.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId,
        },
      },
      include: {
        course: {
          include: {
            modules: {
              include: { lessons: true },
            },
          },
        },
        progress: true,
      },
    });

    if (!enrolment) {
      return NextResponse.json(
        { error: "Enrolment record not found" },
        { status: 403 }
      );
    }

    const lessonBelongsToCourse = enrolment.course.modules.some((m) =>
      m.lessons.some((l) => l.id === lessonId)
    );
    if (!lessonBelongsToCourse) {
      return NextResponse.json(
        { error: "Lesson not found in this course" },
        { status: 404 }
      );
    }

    // 2. Upsert LessonProgress
    await prisma.lessonProgress.upsert({
      where: {
        enrolmentId_lessonId: {
          enrolmentId: enrolment.id,
          lessonId,
        },
      },
      update: {
        completed: Boolean(completed),
        completedAt: completed ? new Date() : null,
      },
      create: {
        enrolmentId: enrolment.id,
        lessonId,
        completed: Boolean(completed),
        completedAt: completed ? new Date() : null,
      },
    });

    // 3. Recalculate percentage
    const allLessons = enrolment.course.modules.flatMap((m) => m.lessons);
    const updatedProgress = await prisma.lessonProgress.findMany({
      where: { enrolmentId: enrolment.id, completed: true },
    });

    const rate = Math.min(
      100,
      Math.round((updatedProgress.length / Math.max(1, allLessons.length)) * 100)
    );

    const updated = await prisma.enrolment.update({
      where: { id: enrolment.id },
      data: {
        progressRate: rate,
        completedAt: rate === 100 ? new Date() : null,
      },
    });

    return NextResponse.json({
      success: true,
      progressRate: updated.progressRate,
      completedLessons: updatedProgress.map((p) => p.lessonId),
    });
  } catch (error: any) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { error: "Failed to update lesson progress" },
      { status: 500 }
    );
  }
}
