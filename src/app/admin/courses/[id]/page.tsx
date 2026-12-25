import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { ArrowLeft } from "lucide-react";
import { CurriculumEditor } from "./curriculum-editor";

export const dynamic = "force-dynamic";

export default async function AdminCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user || !canManageCourses(user.role)) {
    redirect("/auth/signin");
  }

  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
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

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/courses"
          className="inline-flex items-center text-xs text-slate-400 hover:text-white mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          Back to Courses
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
          Curriculum &amp; Details: {course.title}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Edit course metadata, add modules, and author lessons with video URLs, markdown notes, and free previews.
        </p>
      </div>

      <CurriculumEditor course={course} />
    </div>
  );
}
