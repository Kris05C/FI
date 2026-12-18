import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { ArrowLeft, PlayCircle, Lock, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

function isDirectVideoFile(url: string) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
}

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

  if (!course || !lesson || lesson.module.courseId !== course.id) {
    notFound();
  }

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

  if (!course.published && !isEnrolled && !canManageCourses(user?.role)) {
    notFound();
  }

  const canAccess = lesson.previewable || isEnrolled;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6 animate-fade-in">
        <Link
          href={`/courses/${slug}`}
          className="inline-flex items-center text-xs text-slate-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1 group-hover:-translate-x-1 transition-transform" />
          Back to Course Curriculum
        </Link>
      </div>

      <ScrollReveal direction="cinema">
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="p-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 mb-1.5">
                <Badge variant="brand">{course.title}</Badge>
                {lesson.previewable ? (
                  <Badge variant="success" className="badge-shine">Free Preview Lesson</Badge>
                ) : (
                  <Badge variant="neutral">Paid Lesson</Badge>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-display text-white">
                {lesson.title}
              </h1>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                {lesson.module.title} • {lesson.durationMinutes} Minutes
              </div>
            </div>

            {!isEnrolled && (
              <Link href={`/courses/${slug}`}>
                <Button size="sm" className="btn-primary-glow btn-shimmer">
                  Enrol to Unlock Full Course
                </Button>
              </Link>
            )}
          </div>

          {/* Player / Content Viewer */}
          {canAccess ? (
            <div className="p-6 sm:p-10 space-y-6">
              {lesson.videoUrl ? (
                <div className="w-full aspect-video bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                  {isDirectVideoFile(lesson.videoUrl) ? (
                    <video
                      src={lesson.videoUrl}
                      controls
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <iframe
                      src={lesson.videoUrl}
                      title={lesson.title}
                      className="w-full h-full border-0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              ) : (
                <Tilt3DCard intensity={4} className="rounded-2xl">
                  <div className="w-full aspect-video bg-gradient-to-br from-slate-950 via-[#0b1024] to-slate-950 border border-indigo-500/25 rounded-2xl flex flex-col items-center justify-center p-8 text-center relative overflow-hidden group">
                    <div className="hero-glow opacity-70" />
                    <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-16 h-16 rounded-full bg-indigo-600/25 border border-indigo-400/50 flex items-center justify-center text-indigo-300 mb-3 group-hover:scale-110 transition-transform animate-pulse-glow">
                        <PlayCircle className="w-8 h-8" />
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-indigo-300 mb-1">
                        <Sparkles className="w-3 h-3" />
                        PREVIEW STREAM READY
                      </div>
                      <p className="text-base font-semibold font-display text-white">
                        Interactive HD Stream: {lesson.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1.5 max-w-md">
                        Streamed via secure signed media tokens. Video player loaded with playback speed, captions, and code bookmarks.
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              )}

              {/* Lesson Notes & Content */}
              <div className="bg-slate-950/80 p-6 rounded-2xl border border-slate-800/80">
                <h3 className="text-lg font-semibold font-display text-white mb-2">Lesson Notes</h3>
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
              <h3 className="text-lg font-bold font-display text-white">This Lesson is Locked</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                This lesson is only accessible to enrolled learners. Enrol now to unlock the complete syllabus, assessments, and code exercises.
              </p>
              <div className="pt-2">
                <Link href={`/courses/${slug}`}>
                  <Button size="md" className="btn-primary-glow">View Enrolment Options</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </ScrollReveal>
    </div>
  );
}
