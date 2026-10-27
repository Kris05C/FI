import React from "react";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { CoursePlayerView } from "./player-view";

export const dynamic = "force-dynamic";

export default async function CoursePlayerPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/auth/signin");

  // 1. Fetch Enrolment
  const enrolment = await prisma.enrolment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId,
      },
    },
    include: {
      progress: true,
    },
  });

  if (!enrolment) {
    redirect(`/courses`);
  }

  // 2. Fetch full course details
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        orderBy: { orderIndex: "asc" },
        include: {
          lessons: {
            orderBy: { orderIndex: "asc" },
          },
        },
      },
    },
  });

  if (!course) notFound();

  const completedLessonIds = enrolment.progress
    .filter((p) => p.completed)
    .map((p) => p.lessonId);

  return (
    <CoursePlayerView
      course={course}
      enrolment={enrolment}
      initialCompletedLessonIds={completedLessonIds}
    />
  );
}
