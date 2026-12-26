"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, Lock, PlayCircle } from "lucide-react";

interface CurriculumLesson {
  id: string;
  title: string;
  durationMinutes: number;
  previewable: boolean;
}

interface CurriculumModule {
  id: string;
  title: string;
  lessons: CurriculumLesson[];
}

export function CurriculumAccordion({
  courseId,
  courseSlug,
  modules,
  isEnrolled,
  totalLessons,
}: {
  courseId: string;
  courseSlug: string;
  modules: CurriculumModule[];
  isEnrolled: boolean;
  totalLessons: number;
}) {
  const [openIds, setOpenIds] = useState<string[]>(() =>
    modules.map((m) => m.id)
  );

  const allExpanded = modules.length > 0 && openIds.length === modules.length;

  const toggleModule = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setOpenIds(allExpanded ? [] : modules.map((m) => m.id));
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
            Curriculum Schedule
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {modules.length} {modules.length === 1 ? "Module" : "Modules"} • {totalLessons}{" "}
            {totalLessons === 1 ? "Lesson" : "Lessons"}
          </p>
        </div>

        {modules.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300 px-3 py-1.5 rounded-xl bg-slate-900/70 border border-slate-800 transition-colors"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {modules.map((module) => {
          const isOpen = openIds.includes(module.id);

          return (
            <div key={module.id} className="glass-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleModule(module.id)}
                aria-expanded={isOpen}
                className="w-full p-4 min-h-[52px] bg-slate-900/90 border-b border-slate-800/80 flex items-center justify-between gap-3 text-left hover:bg-slate-900 transition-colors"
              >
                <span className="font-semibold font-display text-sm text-slate-100">
                  {module.title}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs text-slate-400 font-mono">
                    {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-400" : ""
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="divide-y divide-slate-800/60">
                  {module.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-indigo-950/20 transition-colors"
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        {lesson.previewable ? (
                          <PlayCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-slate-200 block truncate sm:whitespace-normal">
                            {lesson.title}
                          </span>
                          <div className="text-xs text-slate-400 font-mono">
                            {lesson.durationMinutes} min
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {lesson.previewable ? (
                          <Link href={`/courses/${courseSlug}/preview/${lesson.id}`}>
                            <Badge variant="brand" className="hover:bg-indigo-500/25 cursor-pointer badge-shine">
                              Free Preview
                            </Badge>
                          </Link>
                        ) : isEnrolled ? (
                          <Link href={`/dashboard/learning/${courseId}`}>
                            <Button variant="ghost" size="sm">
                              Open
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-500">Enrol to Unlock</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
