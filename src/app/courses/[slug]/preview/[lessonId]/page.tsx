import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, PlayCircle, Lock, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LessonPreviewPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const user = await getSessionUser();

  const course = await prisma.course.findUnique({
    where: { slug },
  });

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { module: true },
  });

  if (!course || !lesson) {
    notFound();
  }

  // Check enrolment if lesson is not previewable
  let isEnrolled = false;
  if (user) {
    const enrolment = await prisma.enrolment.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
    });
    isEnrolled = Boolean(enrolment);
  }

  const canAccess = lesson.previewable || isEnrolled;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <Link
          href={`/courses/${slug}`}
          className="inline-flex items-center text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          Back to Course Curriculum
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <Badge variant="brand">{course.title}</Badge>
              {lesson.previewable ? (
                <Badge variant="success">Free Preview Lesson</Badge>
              ) : (
                <Badge variant="neutral">Paid Lesson</Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {lesson.title}
            </h1>
            <div className="text-xs text-slate-400 mt-1">
              {lesson.module.title} • {lesson.durationMinutes} Minutes
            </div>
          </div>

          {!isEnrolled && (
            <Link href={`/courses/${slug}`}>
              <Button size="sm">
                Enrol to Unlock Full Course
              </Button>
            </Link>
          )}
        </div>

        {/* Player / Content Viewer */}
        {canAccess ? (
          <div className="p-6 sm:p-10 space-y-6">
            {/* Secure lesson player */}
            <div className="w-full aspect-video bg-slate-950 border border-slate-800 rounded-xl flex flex-col items-center justify-center p-8 text-center relative overflow-hidden group">
              <div className="w-16 h-16 rounded-full bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
                <PlayCircle className="w-8 h-8" />
              </div>
              <p className="text-sm font-semibold text-white">
                Interactive HD Stream: {lesson.title}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Streamed via secure signed media tokens. Video player loaded with playback speed, captions, and code bookmarks.
              </p>
            </div>

            {/* Lesson Notes & Content */}
            <div className="prose prose-invert max-w-none bg-slate-950/60 p-6 rounded-xl border border-slate-800/80">
              <h3 className="text-lg font-semibold text-white mb-2">Lesson Notes</h3>
              <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed font-sans">
                {lesson.contentMarkdown || "Welcome to this interactive preview lesson."}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">This Lesson is Locked</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              This lesson is only accessible to enrolled learners. Enrol now to unlock the complete syllabus, assessments, and code exercises.
            </p>
            <div className="pt-2">
              <Link href={`/courses/${slug}`}>
                <Button size="md">View Enrolment Options</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
