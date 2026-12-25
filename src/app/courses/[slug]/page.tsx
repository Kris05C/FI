import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard, Ambient3DCanvas } from "@/components/ui/motion";
import {
  Clock,
  ShieldCheck,
  PlayCircle,
  Lock,
  CheckCircle,
  ArrowRight,
  BookOpen,
  Award,
  Sparkles,
} from "lucide-react";
import { CourseCheckoutButton } from "./checkout-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  if (!isPostgresUrlConfigured()) {
    return { title: "Course" };
  }
  const { slug } = await params;
  const user = await getSessionUser();
  const course = await prisma.course.findUnique({
    where: { slug },
    select: { title: true, subtitle: true, thumbnailUrl: true, published: true },
  });
  if (!course || (!course.published && !canManageCourses(user?.role))) {
    return { title: "Course Not Found" };
  }
  return {
    title: course.title,
    description: course.subtitle,
    alternates: {
      canonical: `/courses/${slug}`,
    },
    openGraph: {
      title: `${course.title} | Fi`,
      description: course.subtitle,
      url: `/courses/${slug}`,
      type: "website",
      images: [{ url: course.thumbnailUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${course.title} | Fi`,
      description: course.subtitle,
      images: [course.thumbnailUrl],
    },
  };
}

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

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.subtitle || course.description,
    url: `${appUrl}/courses/${course.slug}`,
    provider: {
      "@type": "Organization",
      name: "Fi",
      sameAs: appUrl,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (course.pricePaise / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${appUrl}/courses/${course.slug}`,
    },
  };

  return (
    <div className="relative overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      {/* Subtle 3D Top Atmosphere */}
      <div className="absolute top-0 inset-x-0 h-80 pointer-events-none opacity-35">
        <Ambient3DCanvas variant="indigo" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative z-10">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-slate-400 mb-5 sm:mb-6 animate-fade-in min-w-0">
          <Link href="/courses" className="hover:text-white transition-colors shrink-0">
            Courses
          </Link>
          <span className="shrink-0">/</span>
          <span className="text-slate-200 shrink-0">{course.category}</span>
          <span className="shrink-0">/</span>
          <span className="text-indigo-400 truncate min-w-0">{course.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Main Content Area (2 columns) */}
          <div className="lg:col-span-2 min-w-0 space-y-8 sm:space-y-10">
            <ScrollReveal direction="cinema">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Badge variant="brand" className="badge-shine">{course.category}</Badge>
                  <Badge variant="neutral">{course.level}</Badge>
                  <span className="text-xs text-slate-300 flex items-center bg-slate-900/80 border border-slate-800 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                    {course.durationHours} Hours Total
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight leading-tight">
                  {course.title}
                </h1>
                <p className="mt-4 text-lg text-slate-300 leading-relaxed">
                  {course.subtitle}
                </p>
              </div>
            </ScrollReveal>

            {/* Description */}
            <ScrollReveal delay={80} direction="cinema">
              <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  Course Overview &amp; Outcomes
                </h2>
                <p className="text-slate-300 leading-relaxed text-sm">
                  {course.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800/80">
                  <div className="flex items-start space-x-2 text-sm text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Production repository patterns &amp; strict linting</span>
                  </div>
                  <div className="flex items-start space-x-2 text-sm text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>End-to-end server verification and testing</span>
                  </div>
                  <div className="flex items-start space-x-2 text-sm text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Lesson progress tracking across sessions</span>
                  </div>
                  <div className="flex items-start space-x-2 text-sm text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{course.refundWindowDays}-day transparent refund eligibility</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Curriculum Breakdown */}
            <div className="space-y-6">
              <ScrollReveal>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold font-display text-white">Curriculum Schedule</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      {course.modules.length} Modules • {totalLessons} Comprehensive Lessons
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <div className="space-y-4">
                {course.modules.map((module, mIdx) => (
                  <ScrollReveal key={module.id} delay={mIdx * 70}>
                    <div className="glass-card rounded-2xl overflow-hidden">
                      <div className="p-4 bg-slate-900/90 border-b border-slate-800/80 flex items-center justify-between">
                        <span className="font-semibold font-display text-sm text-slate-100">
                          {module.title}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                          {module.lessons.length} lessons
                        </span>
                      </div>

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
                                <Link href={`/courses/${course.slug}/preview/${lesson.id}`}>
                                  <Badge variant="brand" className="hover:bg-indigo-500/25 cursor-pointer badge-shine">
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
                  </ScrollReveal>
                ))}
              </div>
            </div>

            {/* Instructor Bio */}
            <ScrollReveal direction="cinema">
              <Tilt3DCard intensity={5} className="rounded-2xl">
                <div className="glass-card rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold font-display text-xl text-white shrink-0 shadow-lg shadow-indigo-600/30">
                    {course.instructorName?.[0] || "F"}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-indigo-400 font-semibold uppercase tracking-wider font-display">
                      Instructor
                    </div>
                    <h3 className="text-lg font-bold font-display text-white mt-1">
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
              </Tilt3DCard>
            </ScrollReveal>
          </div>

          {/* Sidebar Purchase & Enrollment Card (1 column) */}
          <div className="lg:col-span-1 min-w-0">
            <div className="lg:sticky lg:top-24">
              <ScrollReveal direction="scale">
                <Tilt3DCard intensity={6} className="rounded-2xl">
                  <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border-scan">
                    <div className="relative h-48 w-full bg-slate-800 overflow-hidden">
                      <Image
                        src={course.thumbnailUrl}
                        alt={course.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                    </div>

                    <div className="p-6 space-y-6">
                      <div>
                        <div className="flex items-baseline space-x-3">
                          <span className="text-3xl font-extrabold font-display text-white">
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
                            <Button size="lg" className="w-full btn-primary-glow btn-shimmer">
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

                      <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-400">
                        <div className="flex items-center space-x-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{course.refundWindowDays}-day money-back refund eligibility</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>Access on mobile, tablet, and desktop</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Award className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>Track completion progress in your account</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
