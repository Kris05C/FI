import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Plus, Users, Clock, Edit3 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    include: {
      modules: {
        include: { lessons: true },
      },
      enrolments: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Course & Curriculum Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure courses, pricing in paise, modules, lessons, and refund eligibility windows.
          </p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1.5" />
          Create New Course
        </Button>
      </div>

      <div className="space-y-4">
        {courses.map((course) => {
          const totalLessons = course.modules.reduce(
            (acc, m) => acc + m.lessons.length,
            0
          );

          return (
            <Card key={course.id} className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start space-x-4">
                  <div className="w-20 h-20 rounded-xl bg-slate-800 overflow-hidden shrink-0 hidden sm:block">
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-base font-bold text-white">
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

                    <div className="text-xs text-slate-400 flex flex-wrap gap-4 pt-1">
                      <span>Instructor: {course.instructorName}</span>
                      <span>Level: {course.level}</span>
                      <span>{course.modules.length} Modules • {totalLessons} Lessons</span>
                      <span>Refund Window: {course.refundWindowDays} days</span>
                      <span className="text-emerald-400 font-semibold">
                        {course.enrolments.length} Enrolled Learners
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 shrink-0">
                  <div className="text-right">
                    <div className="text-lg font-bold text-white">
                      {formatPaise(course.pricePaise)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Paise: {course.pricePaise.toLocaleString()}
                    </div>
                  </div>

                  <Link href={`/courses/${course.slug}`}>
                    <Button variant="outline" size="sm">
                      <Edit3 className="w-3.5 h-3.5 mr-1" />
                      View Live
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
