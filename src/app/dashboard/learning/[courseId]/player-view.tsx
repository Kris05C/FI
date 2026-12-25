"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  PlayCircle,
  CheckCircle,
  Circle,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Award,
  Sparkles,
} from "lucide-react";

interface LessonItem {
  id: string;
  title: string;
  durationMinutes: number;
  videoUrl: string | null;
  contentMarkdown: string | null;
}

interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface CoursePlayerViewProps {
  course: {
    id: string;
    title: string;
    modules: ModuleItem[];
  };
  enrolment: {
    progressRate: number;
  };
  initialCompletedLessonIds: string[];
}

function isDirectVideoFile(url: string) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
}

export function CoursePlayerView({
  course,
  enrolment,
  initialCompletedLessonIds,
}: CoursePlayerViewProps) {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    allLessons[0]?.id || ""
  );
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedLessonIds
  );
  const [progressRate, setProgressRate] = useState<number>(
    enrolment.progressRate
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeLesson = allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  const activeIdx = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const isCompleted = activeLesson ? completedIds.includes(activeLesson.id) : false;

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    setLoading(true);
    setError(null);

    const willComplete = !isCompleted;
    try {
      const res = await fetch("/api/learning/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          lessonId: activeLesson.id,
          completed: willComplete,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update lesson progress");
      }
      setProgressRate(data.progressRate);
      setCompletedIds(data.completedLessons);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update lesson progress");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (activeIdx < allLessons.length - 1) {
      setActiveLessonId(allLessons[activeIdx + 1].id);
    }
  };

  const handlePrev = () => {
    if (activeIdx > 0) {
      setActiveLessonId(allLessons[activeIdx - 1].id);
    }
  };

  return (
    <div className="space-y-6 animate-cinema">
      {/* Top Banner & Progress */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 border-scan">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/learning"
              className="inline-flex items-center text-xs text-slate-400 hover:text-white mb-2 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1 group-hover:-translate-x-1 transition-transform" />
              Back to My Courses
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-white">
              {course.title}
            </h1>
          </div>

          <div className="text-left sm:text-right flex items-center justify-between sm:justify-end space-x-3">
            <div>
              <div className="text-xs text-slate-400">Course Progress</div>
              <div className="text-lg font-bold font-display text-indigo-400">
                {progressRate}% Complete
              </div>
            </div>
            {progressRate === 100 && (
              <Badge variant="success" className="px-3 py-1 flex items-center space-x-1 badge-shine">
                <Award className="w-3.5 h-3.5 mr-1" />
                <span>Course Completed</span>
              </Badge>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-2.5 mt-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2.5 rounded-full transition-all duration-500 progress-bar-animated"
            style={{ width: `${Math.max(3, progressRate)}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Player on left, Curriculum Sidebar on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Lesson Screen (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
            {/* Video Player Display */}
            {activeLesson?.videoUrl ? (
              <div className="w-full aspect-video bg-slate-950 border-b border-slate-800">
                {isDirectVideoFile(activeLesson.videoUrl) ? (
                  <video
                    key={activeLesson.id}
                    src={activeLesson.videoUrl}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    key={activeLesson.id}
                    src={activeLesson.videoUrl}
                    title={activeLesson.title}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            ) : (
              <div className="w-full aspect-video bg-gradient-to-br from-slate-950 via-[#0a1026] to-slate-950 flex flex-col items-center justify-center p-8 text-center relative border-b border-slate-800 overflow-hidden group">
                <div className="hero-glow opacity-70" />
                <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-indigo-600/30 border border-indigo-400/50 flex items-center justify-center text-indigo-300 mb-3 shadow-lg animate-pulse-glow group-hover:scale-110 transition-transform">
                    <PlayCircle className="w-8 h-8" />
                  </div>
                  <div className="inline-flex items-center gap-1 text-[10px] font-mono text-indigo-300 uppercase tracking-wider mb-1">
                    <Sparkles className="w-3 h-3" />
                    Lesson Content
                  </div>
                  <h2 className="text-base font-semibold font-display text-white">
                    {activeLesson?.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    No video URL is configured for this lesson yet. Read the lesson notes below and mark complete when finished.
                  </p>
                </div>
              </div>
            )}

            {/* Lesson Actions */}
            <div className="p-4 sm:p-6 bg-slate-900/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold font-display text-white">
                  {activeLesson?.title}
                </h3>
                <div className="text-xs text-slate-400 mt-0.5 font-mono">
                  Duration: {activeLesson?.durationMinutes} min • Lesson {activeIdx + 1} of {allLessons.length}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant={isCompleted ? "secondary" : "primary"}
                  size="sm"
                  className={!isCompleted ? "btn-primary-glow btn-shimmer" : ""}
                  loading={loading}
                  onClick={handleToggleComplete}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-1.5 text-emerald-400" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 mr-1.5" />
                      Mark as Complete
                    </>
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <div role="alert" className="mx-6 mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400">
                {error}
              </div>
            )}

            {/* Markdown / Notes Content */}
            <div className="p-4 sm:p-6 space-y-4">
              <h4 className="text-sm font-semibold font-display text-slate-200">
                Lesson Notes &amp; Architecture Breakdown
              </h4>
              <div className="bg-slate-950/90 p-4 sm:p-6 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-300 whitespace-pre-wrap break-words leading-relaxed font-mono overflow-x-auto">
                {activeLesson?.contentMarkdown || "No lesson notes available."}
              </div>
            </div>

            {/* Previous / Next Lesson Footer */}
            <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-wrap justify-between items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrev}
                disabled={activeIdx === 0}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous Lesson
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleNext}
                disabled={activeIdx === allLessons.length - 1}
              >
                Next Lesson
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Curriculum Sidebar (1 col) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-card rounded-2xl p-4 lg:sticky lg:top-24">
            <h3 className="text-sm font-bold font-display text-white mb-3">
              Course Curriculum
            </h3>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
              {course.modules.map((m) => (
                <div key={m.id} className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">
                    {m.title}
                  </div>
                  <div className="space-y-1">
                    {m.lessons.map((lesson) => {
                      const isCurActive = lesson.id === activeLessonId;
                      const isCurDone = completedIds.includes(lesson.id);

                      return (
                        <button
                          key={lesson.id}
                          onClick={() => setActiveLessonId(lesson.id)}
                          className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition-all ${
                            isCurActive
                              ? "bg-indigo-600/20 border border-indigo-500/50 text-white shadow-sm"
                              : "text-slate-300 hover:bg-slate-800/80 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            {isCurDone ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 shrink-0 ml-1 font-mono">
                            {lesson.durationMinutes}m
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
