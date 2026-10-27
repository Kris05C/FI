import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Clock, Search, BookOpen, Filter } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CoursesCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; level?: string }>;
}) {
  const { q, category, level } = await searchParams;

  const whereClause: any = { published: true };

  if (category && category !== "all") {
    whereClause.category = category;
  }

  if (level && level !== "all") {
    whereClause.level = level;
  }

  if (q) {
    whereClause.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { subtitle: { contains: q } },
    ];
  }

  const courses = await prisma.course.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      modules: {
        include: { lessons: true },
      },
    },
  });

  const categories = [
    { label: "All Topics", value: "all" },
    { label: "Artificial Intelligence", value: "Artificial Intelligence" },
    { label: "Cloud & DevOps", value: "Cloud & DevOps" },
    { label: "Frontend Engineering", value: "Frontend Engineering" },
  ];

  const levels = [
    { label: "All Levels", value: "all" },
    { label: "Beginner", value: "BEGINNER" },
    { label: "Intermediate", value: "INTERMEDIATE" },
    { label: "Advanced", value: "ADVANCED" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-3xl mb-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Technology Course Catalogue
        </h1>
        <p className="text-slate-400 mt-2 text-base leading-relaxed">
          Production-proven engineering courses taught through real-world system implementations. All courses backed by our transparent 14-day refund policy.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-8 shadow-sm">
        <form method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              name="q"
              defaultValue={q || ""}
              placeholder="Search courses by topic, tool, or keyword..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <select
              name="category"
              defaultValue={category || "all"}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <select
              name="level"
              defaultValue={level || "all"}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {levels.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <Button type="submit" variant="secondary" size="md">
              Filter
            </Button>
          </div>
        </form>
      </div>

      {/* Results Grid */}
      {courses.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white">No courses found</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search terms or filters to find what you are looking for.
          </p>
          <div className="mt-6">
            <Link href="/courses">
              <Button variant="secondary" size="sm">
                Clear Filters
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course) => {
            const lessonCount = course.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );

            return (
              <Card key={course.id} className="flex flex-col group hover:border-indigo-500/40">
                <div className="relative h-48 w-full bg-slate-800 overflow-hidden">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge variant="brand">{course.category}</Badge>
                  </div>
                </div>

                <CardHeader>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center">
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      {course.durationHours} Hours • {lessonCount} Lessons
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

                <CardContent className="mt-auto">
                  <div className="text-xs text-slate-400">
                    Instructor: <span className="text-slate-200 font-medium">{course.instructorName}</span>
                  </div>
                </CardContent>

                <CardFooter className="pt-4 border-t border-slate-800/80">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-xl font-bold text-white">
                      {formatPaise(course.pricePaise)}
                    </span>
                    {course.originalPricePaise > course.pricePaise && (
                      <span className="text-xs text-slate-500 line-through">
                        {formatPaise(course.originalPricePaise)}
                      </span>
                    )}
                  </div>
                  <Link href={`/courses/${course.slug}`}>
                    <Button variant="primary" size="sm">
                      View Curriculum
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
