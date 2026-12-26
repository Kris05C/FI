"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Tilt3DCard } from "@/components/ui/motion";
import { Clock, Search, BookOpen, ArrowUpDown, X } from "lucide-react";
import { COURSE_CATEGORIES, COURSE_LEVELS } from "@/config/courses";

export interface CourseCatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  durationHours: number;
  pricePaise: number;
  originalPricePaise: number;
  thumbnailUrl: string;
  instructorName: string;
  lessonCount: number;
  createdAt: string;
}

export function CoursesBrowser({
  courses,
  initialQuery = "",
  initialCategory = "all",
  initialLevel = "all",
  initialSort = "newest",
  catalogUnavailable = false,
}: {
  courses: CourseCatalogItem[];
  initialQuery?: string;
  initialCategory?: string;
  initialLevel?: string;
  initialSort?: string;
  catalogUnavailable?: boolean;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || "all");
  const [level, setLevel] = useState(initialLevel || "all");
  const [sort, setSort] = useState(initialSort || "newest");

  useEffect(() => {
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (category && category !== "all") sp.set("category", category);
    if (level && level !== "all") sp.set("level", level);
    if (sort && sort !== "newest") sp.set("sort", sort);
    const qs = sp.toString();
    const target = qs ? `/courses?${qs}` : "/courses";
    window.history.replaceState(null, "", target);
  }, [query, category, level, sort]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();

    const matched = courses.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (qLower) {
        const hay = `${c.title} ${c.subtitle} ${c.description} ${c.category} ${c.instructorName}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sort === "price_asc") return a.pricePaise - b.pricePaise;
      if (sort === "price_desc") return b.pricePaise - a.pricePaise;
      if (sort === "duration_desc") return b.durationHours - a.durationHours;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [courses, query, category, level, sort]);

  const hasFilters = Boolean(query.trim()) || category !== "all" || level !== "all" || sort !== "newest";

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setLevel("all");
    setSort("newest");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
      {/* Quick Category Chips */}
      <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-2 mb-5 pb-1">
        {COURSE_CATEGORIES.map((c) => {
          const isActive = category === c.value;
          return (
            <button
              key={c.value}
              type="button"
              onClick={() => setCategory(c.value)}
              className={`inline-flex items-center shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border whitespace-nowrap ${
                isActive
                  ? "bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30"
                  : "bg-slate-900/75 text-slate-300 border-slate-800 hover:border-indigo-500/40 hover:text-white"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Live Filter, Search and Sort Bar */}
      <div className="glass-panel rounded-2xl p-3.5 sm:p-4 mb-6 sm:mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-stretch">
          <div className="relative sm:col-span-2 lg:col-span-5">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses by topic, tool, or instructor..."
              aria-label="Search courses"
              className="w-full h-11 bg-slate-950/90 border border-slate-700/80 rounded-xl pl-9 pr-9 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="lg:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full h-11 bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {COURSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter by level"
              className="w-full h-11 bg-slate-950/90 border border-slate-700/80 rounded-xl px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {COURSE_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
            <div className="relative flex-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort courses"
                className="w-full h-11 bg-slate-950/90 border border-slate-700/80 rounded-xl pl-8 pr-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="duration_desc">Longest Duration</option>
              </select>
            </div>
            {hasFilters && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={resetFilters}
                className="h-11 shrink-0"
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-6">
        <span>
          Showing <strong className="text-white">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "course" : "courses"}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 sm:py-20 glass-card rounded-2xl p-6 sm:p-8">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white">
            {catalogUnavailable ? "Course catalog temporarily unavailable" : "No courses match your filters"}
          </h3>
          <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            {catalogUnavailable
              ? "Verify DATABASE_URL points to PostgreSQL and reload to load published courses."
              : "Try adjusting your search terms, level, or category filters."}
          </p>
          {!catalogUnavailable && hasFilters && (
            <div className="mt-6">
              <Button type="button" variant="secondary" size="sm" onClick={resetFilters}>
                Show All Courses
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {filtered.map((course) => {
            const discountPct =
              course.originalPricePaise > course.pricePaise && course.pricePaise > 0
                ? Math.round(
                    ((course.originalPricePaise - course.pricePaise) /
                      course.originalPricePaise) *
                      100
                  )
                : 0;

            return (
              <Tilt3DCard key={course.id} className="h-full rounded-2xl" intensity={6}>
                <Card className="h-full flex flex-col group glass-card hover:border-indigo-500/40">
                  <Link href={`/courses/${course.slug}`} className="relative h-44 sm:h-48 w-full bg-slate-800 overflow-hidden block">
                    <Image
                      src={course.thumbnailUrl}
                      alt={course.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                    <div className="absolute top-3 left-3">
                      <Badge variant="brand">{course.category}</Badge>
                    </div>
                    {course.pricePaise === 0 ? (
                      <div className="absolute top-3 right-3">
                        <Badge variant="success" className="text-[10px] badge-shine">
                          FREE COURSE
                        </Badge>
                      </div>
                    ) : discountPct > 0 ? (
                      <div className="absolute top-3 right-3">
                        <Badge variant="success" className="text-[10px] badge-shine">
                          {discountPct}% OFF
                        </Badge>
                      </div>
                    ) : null}
                  </Link>

                  <CardHeader>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                      <span className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1 text-indigo-400 shrink-0" />
                        {course.durationHours}h • {course.lessonCount} Lessons
                      </span>
                      <Badge variant="neutral">{course.level}</Badge>
                    </div>
                    <CardTitle className="line-clamp-2 sm:line-clamp-1 group-hover:text-indigo-300 transition-colors">
                      <Link href={`/courses/${course.slug}`}>{course.title}</Link>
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

                  <CardFooter className="pt-4 mt-auto border-t border-slate-800/80 gap-2">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-xl font-bold font-display text-white">
                        {course.pricePaise === 0 ? "Free" : formatPaise(course.pricePaise)}
                      </span>
                      {course.originalPricePaise > course.pricePaise && (
                        <span className="text-xs text-slate-500 line-through">
                          {formatPaise(course.originalPricePaise)}
                        </span>
                      )}
                    </div>
                    <Link href={`/courses/${course.slug}`}>
                      <Button variant="primary" size="sm" className="btn-shimmer min-h-[38px]">
                        View Curriculum
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              </Tilt3DCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
