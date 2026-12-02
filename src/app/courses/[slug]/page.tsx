import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Clock,
  ShieldCheck,
  PlayCircle,
  Lock,
  CheckCircle,
  ArrowRight,
  BookOpen,
  Award,
} from "lucide-react";
import { CourseCheckoutButton } from "./checkout-button";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getSessionUser();

  const course = await prisma.course.findUnique({
    where: { slug },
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

  // Check if currently logged in user is already enrolled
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

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-slate-400 mb-6">
        <Link href="/courses" className="hover:text-white">
          Courses
        </Link>
        <span>/</span>
        <span className="text-slate-200">{course.category}</span>
        <span>/</span>
        <span className="text-indigo-400 truncate">{course.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content Area (2 columns) */}
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant="brand">{course.category}</Badge>
              <Badge variant="neutral">{course.level}</Badge>
              <span className="text-xs text-slate-400 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1" />
                {course.durationHours} Hours Total
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {course.title}
            </h1>
            <p className="mt-4 text-lg text-slate-300 leading-relaxed">
              {course.subtitle}
            </p>
          </div>

          {/* Description */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 className="text-xl font-bold text-white">Course Overview & Outcomes</h2>
            <p className="text-slate-300 leading-relaxed text-sm">
              {course.description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800">
              <div className="flex items-start space-x-2 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Production repository patterns & strict linting</span>
              </div>
              <div className="flex items-start space-x-2 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>End-to-end server verification and testing</span>
              </div>
              <div className="flex items-start space-x-2 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Downloadable completion credential</span>
              </div>
              <div className="flex items-start space-x-2 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>14-day transparent refund eligibility</span>
              </div>
            </div>
          </div>

          {/* Curriculum Breakdown */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Curriculum Schedule</h2>
                <p className="text-xs text-slate-400 mt-1">
                  {course.modules.length} Modules • {totalLessons} Comprehensive Lessons
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {course.modules.map((module, mIdx) => (
                <div
                  key={module.id}
                  className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden"
                >
                  <div className="p-4 bg-slate-850/60 border-b border-slate-850 flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-200">
                      {module.title}
                    </span>
                    <span className="text-xs text-slate-400">
                      {module.lessons.length} lessons
                    </span>
                  </div>

                  <div className="divide-y divide-slate-800/60">
                    {module.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          {lesson.previewable ? (
                            <PlayCircle className="w-4 h-4 text-indigo-400 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <div>
                            <span className="text-sm font-medium text-slate-200">
                              {lesson.title}
                            </span>
                            <div className="text-xs text-slate-400">
                              {lesson.durationMinutes} min
                            </div>
                          </div>
                        </div>

                        <div>
                          {lesson.previewable ? (
                            <Link href={`/courses/${course.slug}/preview/${lesson.id}`}>
                              <Badge variant="brand" className="hover:bg-indigo-500/20 cursor-pointer">
                                Free Preview
                              </Badge>
                            </Link>
                          ) : isEnrolled ? (
                            <Link href={`/dashboard/learning/${course.id}`}>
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
                </div>
              ))}
            </div>
          </div>

          {/* Instructor Bio */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex items-start space-x-4">
            <div className="w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xl text-white shrink-0">
              {course.instructorName[0]}
            </div>
            <div>
              <div className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">
                Instructor
              </div>
              <h3 className="text-lg font-bold text-white mt-1">
                {course.instructorName}
              </h3>
              <div className="text-xs text-slate-400 mb-2">
                {course.instructorRole}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {course.instructorBio || "Senior engineering lead with deep hands-on expertise building production systems."}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar Purchase & Enrollment Card (1 column) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="relative h-48 w-full bg-slate-800">
              <Image
                src={course.thumbnailUrl}
                alt={course.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 space-y-6">
              <div>
                <div className="flex items-baseline space-x-3">
                  <span className="text-3xl font-extrabold text-white">
                    {formatPaise(course.pricePaise)}
                  </span>
                  {course.originalPricePaise > course.pricePaise && (
                    <span className="text-sm text-slate-500 line-through">
                      {formatPaise(course.originalPricePaise)}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  One-time payment • Lifetime access included
                </div>
              </div>

              {isEnrolled ? (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2 shrink-0" />
                    <span>You are enrolled in this course</span>
                  </div>
                  <Link href={`/dashboard/learning/${course.id}`} className="block">
                    <Button size="lg" className="w-full">
                      Continue Learning
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <CourseCheckoutButton
                  courseId={course.id}
                  courseTitle={course.title}
                  pricePaise={course.pricePaise}
                  isLoggedIn={Boolean(user)}
                />
              )}

              {/* Policy & Trust checklist */}
              <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-400">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{course.refundWindowDays}-day money-back refund guarantee</span>
                </div>
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span>Access on mobile, tablet, and desktop</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Verifiable Certificate of Completion</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
