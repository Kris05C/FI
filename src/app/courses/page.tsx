import React from "react";
import type { Metadata } from "next";
import { prisma, isPostgresUrlConfigured } from "@/lib/db/prisma";
import { ScrollReveal, Ambient3DCanvas } from "@/components/ui/motion";
import { Sparkles } from "lucide-react";
import { CoursesBrowser, CourseCatalogItem } from "./courses-browser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Technology Course Catalogue",
  description:
    "Browse production-proven full-stack, AI engineering, cloud, Kubernetes, data engineering, mobile, and cybersecurity courses on Fi.",
  alternates: {
    canonical: "/courses",
  },
  openGraph: {
    title: "Technology Course Catalogue | Fi",
    description:
      "Browse production-proven full-stack, AI engineering, cloud, Kubernetes, data engineering, mobile, and cybersecurity courses on Fi.",
    url: "/courses",
  },
};

export default async function CoursesCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; level?: string; sort?: string }>;
}) {
  const { q = "", category = "all", level = "all", sort = "newest" } = await searchParams;

  let courses: CourseCatalogItem[] = [];
  let catalogUnavailable = false;

  if (!isPostgresUrlConfigured()) {
    catalogUnavailable = true;
  } else {
    try {
      const dbCourses = await prisma.course.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          description: true,
          category: true,
          level: true,
          durationHours: true,
          pricePaise: true,
          originalPricePaise: true,
          thumbnailUrl: true,
          instructorName: true,
          createdAt: true,
          modules: {
            select: {
              _count: { select: { lessons: true } },
            },
          },
        },
      });

      courses = dbCourses.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        category: c.category,
        level: c.level,
        durationHours: c.durationHours,
        pricePaise: c.pricePaise,
        originalPricePaise: c.originalPricePaise,
        thumbnailUrl: c.thumbnailUrl,
        instructorName: c.instructorName,
        lessonCount: c.modules.reduce((acc, m) => acc + m._count.lessons, 0),
        createdAt: c.createdAt.toISOString(),
      }));
    } catch (err) {
      catalogUnavailable = true;
      console.error("[CoursesCataloguePage] Failed to load courses:", err);
    }
  }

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
              <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
                Production-proven engineering courses taught through real-world system implementations. Backed by our transparent 14-day refund policy.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <CoursesBrowser
        courses={courses}
        initialQuery={q}
        initialCategory={category}
        initialLevel={level}
        initialSort={sort}
        catalogUnavailable={catalogUnavailable}
      />
    </div>
  );
}
