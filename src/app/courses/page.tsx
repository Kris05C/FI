import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Tilt3DCard, ScrollReveal, Ambient3DCanvas } from "@/components/ui/motion";
import { Clock, Search, BookOpen, ArrowUpDown, Sparkles } from "lucide-react";
import { COURSE_CATEGORIES, COURSE_LEVELS } from "@/config/courses";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technology Course Catalogue",
  description:
    "Browse production-proven full-stack, AI engineering, cloud, Kubernetes, data engineering, and cybersecurity courses on Fi.",
  alternates: {
    canonical: "/courses",
  },
  openGraph: {
    title: "Technology Course Catalogue | Fi",
    description:
      "Browse production-proven full-stack, AI engineering, cloud, Kubernetes, data engineering, and cybersecurity courses on Fi.",
    url: "/courses",
  },
};

export default async function CoursesCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; level?: string; sort?: string }>;
}) {
  const { q, category, level, sort = "newest" } = await searchParams;

  const whereClause: Record<string, unknown> = { published: true };

  if (category && category !== "all") {
    whereClause.category = category;
  }

  if (level && level !== "all") {
    whereClause.level = level;
  }

  if (q) {
    whereClause.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { subtitle: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy =
    sort === "price_asc"
      ? ({ pricePaise: "asc" } as const)
      : sort === "price_desc"
      ? ({ pricePaise: "desc" } as const)
      : sort === "duration_desc"
      ? ({ durationHours: "desc" } as const)
      : ({ createdAt: "desc" } as const);

  let courses: Array<{
    id: string;
    slug: string;
    title: string;
    subtitle: string;
    category: string;
    level: string;
    durationHours: number;
    pricePaise: number;
    originalPricePaise: number;
    thumbnailUrl: string;
    instructorName: string;
    modules: { _count: { lessons: number } }[];
  }> = [];
  let catalogUnavailable = false;

  if (!isPostgresUrlConfigured()) {
    catalogUnavailable = true;
  } else {
    try {
      courses = await prisma.course.findMany({
        where: whereClause,
        orderBy,
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          category: true,
          level: true,
          durationHours: true,
          pricePaise: true,
          originalPricePaise: true,
          thumbnailUrl: true,
          instructorName: true,
          modules: {
            select: {
              _count: { select: { lessons: true } },
            },
          },
        },
      });
    } catch (err) {
      catalogUnavailable = true;
      console.error("[CoursesCataloguePage] Failed to load courses:", err);
    }
  }

  const buildFilterHref = (nextCat: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (nextCat && nextCat !== "all") sp.set("category", nextCat);
    if (level && level !== "all") sp.set("level", level);
    if (sort && sort !== "newest") sp.set("sort", sort);
    const qs = sp.toString();
    return qs ? `/courses?${qs}` : "/courses";
  };

  return (
    <div className="relative overflow-hidden">
      {/* Cinematic 3D Header Banner */}
      <section className="relative border-b border-slate-800/60 py-10 sm:py-16 overflow-hidden">
        <div className="hero-glow opacity-75" />
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-40 pointer-events-none hidden md:block">
          <Ambient3DCanvas variant="indigo" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal direction="cinema">
            <div className="max-w-3xl">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold mb-4 badge-shine">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Curated Engineering Tracks</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
                Technology <span className="text-animate-gradient">Course Catalogue</span>
              </h1>
              <p className="text-slate-300 mt-3 text-base leading-relaxed">
                Production-proven engineering courses taught through real-world system implementations. Backed by our transparent 14-day refund policy.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        {/* Quick Category Chips */}
        <ScrollReveal>
          <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 mb-5 pb-1">
            {COURSE_CATEGORIES.map((c) => {
              const isActive = (category || "all") === c.value;
              return (
                <Link
                  key={c.value}
                  href={buildFilterHref(c.value)}
                  className={`inline-flex items-center shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border whitespace-nowrap ${
                    isActive
                      ? "bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30 sm:scale-[1.03]"
                      : "bg-slate-900/75 text-slate-300 border-slate-800 hover:border-indigo-500/40 hover:text-white"
                  }`}
                >
                  {c.label}
                </Link>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Filter, Search and Sort Bar */}
        <ScrollReveal delay={80}>
          <div className="glass-panel rounded-2xl p-4 mb-8">
            <form method="GET" className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
              <div className="relative md:col-span-5">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="q"
                  defaultValue={q || ""}
                  placeholder="Search courses by topic, tool, or keyword..."
                  className="w-full h-10 bg-slate-950/90 border border-slate-700/80 rounded-xl pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  name="category"
                  defaultValue={category || "all"}
                  aria-label="Filter by category"
                  className="w-full h-10 bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {COURSE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  name="level"
                  defaultValue={level || "all"}
                  aria-label="Filter by level"
                  className="w-full h-10 bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {COURSE_LEVELS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 flex gap-2">
                <div className="relative flex-1">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    name="sort"
                    defaultValue={sort}
                    aria-label="Sort courses"
                    className="w-full h-10 bg-slate-950/90 border border-slate-700/80 rounded-xl pl-8 pr-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low → High</option>
                    <option value="price_desc">Price: High → Low</option>
                    <option value="duration_desc">Longest Duration</option>
                  </select>
                </div>
                <Button type="submit" variant="primary" size="md" className="h-10 shrink-0 btn-shimmer">
                  Apply
                </Button>
              </div>
            </form>
          </div>
        </ScrollReveal>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-6">
          <span>
            Showing <strong className="text-white">{courses.length}</strong>{" "}
            {courses.length === 1 ? "course" : "courses"}
          </span>
          {(q || (category && category !== "all") || (level && level !== "all")) && (
            <Link href="/courses" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Reset all filters
            </Link>
          )}
        </div>

        {/* Results Grid */}
        {courses.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-2xl p-8">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white">
              {catalogUnavailable ? "Course catalog temporarily unavailable" : "No courses found"}
            </h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              {catalogUnavailable
                ? "The database connection is currently unavailable. Please verify your database settings and try again."
                : "Try adjusting your search terms or filters to find what you are looking for."}
            </p>
            {!catalogUnavailable && (
              <div className="mt-6">
                <Link href="/courses">
                  <Button variant="secondary" size="sm">
                    Clear Filters
                  </Button>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {courses.map((course, idx) => {
              const lessonCount = course.modules.reduce(
                (acc, module) => acc + module._count.lessons,
                0
              );
              const discountPct =
                course.originalPricePaise > course.pricePaise
                  ? Math.round(
                      ((course.originalPricePaise - course.pricePaise) /
                        course.originalPricePaise) *
                        100
                    )
                  : 0;

              return (
                <ScrollReveal key={course.id} delay={(idx % 3) * 90} direction="cinema">
                  <Tilt3DCard className="h-full rounded-2xl" intensity={7}>
                    <Card className="h-full flex flex-col group glass-card hover:border-indigo-500/40">
                      <div className="relative h-48 w-full bg-slate-800 overflow-hidden">
                        <Image
                          src={course.thumbnailUrl}
                          alt={course.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                        <div className="absolute top-3 left-3">
                          <Badge variant="brand">{course.category}</Badge>
                        </div>
                        {discountPct > 0 && (
                          <div className="absolute top-3 right-3">
                            <Badge variant="success" className="text-[10px] badge-shine">
                              {discountPct}% OFF
                            </Badge>
                          </div>
                        )}
                      </div>

                      <CardHeader>
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                          <span className="flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1 text-indigo-400" />
                            {course.durationHours}h • {lessonCount} Lessons
                          </span>
                          <Badge variant="neutral">{course.level}</Badge>
                        </div>
                        <CardTitle className="line-clamp-1 group-hover:text-indigo-300 transition-colors">
                          {course.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">
                          {course.subtitle}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex-1 pt-0">
                        <div className="text-xs text-slate-400">
                          Instructor:{" "}
                          <span className="text-slate-200 font-medium">
                            {course.instructorName}
                          </span>
                        </div>
                      </CardContent>

                      <CardFooter className="pt-4 mt-auto border-t border-slate-800/80">
                        <div className="flex items-baseline space-x-2">
                          <span className="text-xl font-bold font-display text-white">
                            {formatPaise(course.pricePaise)}
                          </span>
                          {course.originalPricePaise > course.pricePaise && (
                            <span className="text-xs text-slate-500 line-through">
                              {formatPaise(course.originalPricePaise)}
                            </span>
                          )}
                        </div>
                        <Link href={`/courses/${course.slug}`}>
                          <Button variant="primary" size="sm" className="btn-shimmer">
                            View Curriculum
                          </Button>
                        </Link>
                      </CardFooter>
                    </Card>
                  </Tilt3DCard>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
