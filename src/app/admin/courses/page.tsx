import React from "react";
import Image from "next/image";
import { prisma } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { CreateCourseButton } from "./create-course-button";
import { CourseActions } from "./course-actions";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      category: true,
      level: true,
      pricePaise: true,
      refundWindowDays: true,
      published: true,
      thumbnailUrl: true,
      instructorName: true,
      modules: {
        select: {
          _count: { select: { lessons: true } },
        },
      },
      _count: { select: { enrolments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Course &amp; Curriculum Management
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Configure courses, pricing in paise, modules, lessons, and refund eligibility windows.
            </p>
          </div>
          <CreateCourseButton />
        </div>
      </ScrollReveal>

      <div className="space-y-4">
        {courses.map((course, idx) => {
          const totalLessons = course.modules.reduce(
            (acc, m) => acc + m._count.lessons,
            0
          );

          return (
            <ScrollReveal key={course.id} delay={idx * 50} direction="cinema">
              <Tilt3DCard intensity={3} className="rounded-2xl">
                <Card className="p-6 glass-card">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4 min-w-0">
                      <div className="relative w-20 h-20 rounded-xl bg-slate-800 overflow-hidden shrink-0 hidden sm:block">
                        <Image
                          src={course.thumbnailUrl}
                          alt={course.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold font-display text-white">
                            {course.title}
                          </h3>
                          <Badge variant={course.published ? "success" : "neutral"}>
                            {course.published ? "Published" : "Draft"}
                          </Badge>
                          <Badge variant="brand">{course.category}</Badge>
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-1">
                          {course.subtitle}
                        </p>

                        <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1 pt-1">
                          <span>Instructor: {course.instructorName}</span>
                          <span>Level: {course.level}</span>
                          <span>{course.modules.length} Modules • {totalLessons} Lessons</span>
                          <span>Refund Window: {course.refundWindowDays} days</span>
                          <span className="text-emerald-400 font-semibold">
                            {course._count.enrolments} Enrolled Learners
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end space-x-4 shrink-0">
                      <div className="text-left md:text-right">
                        <div className="text-lg font-bold font-display text-white">
                          {formatPaise(course.pricePaise)}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          Paise: {course.pricePaise.toLocaleString()}
                        </div>
                      </div>

                      <CourseActions
                        course={{
                          id: course.id,
                          slug: course.slug,
                          title: course.title,
                          subtitle: course.subtitle,
                          pricePaise: course.pricePaise,
                          refundWindowDays: course.refundWindowDays,
                          published: course.published,
                        }}
                      />
                    </div>
                  </div>
                </Card>
              </Tilt3DCard>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
