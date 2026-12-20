import React from "react";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { Play, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyLearningPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const enrolments = await prisma.enrolment.findMany({
    where: { userId: user.id },
    select: {
      id: true,
      enrolledAt: true,
      progressRate: true,
      course: {
        select: {
          id: true,
          title: true,
          subtitle: true,
          category: true,
          thumbnailUrl: true,
          modules: {
            select: {
              _count: { select: { lessons: true } },
            },
          },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            My Enrolled Courses
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Continue your engineering curriculum and track completed lessons across sessions.
          </p>
        </div>
      </ScrollReveal>

      {enrolments.length === 0 ? (
        <ScrollReveal>
          <Card className="p-12 text-center space-y-4 glass-card">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold font-display text-white">No courses enrolled yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              Browse our course catalogue to find production-grade engineering courses and start learning.
            </p>
            <div className="pt-2">
              <Link href="/courses">
                <Button size="md" className="btn-primary-glow btn-shimmer">Explore Courses</Button>
              </Link>
            </div>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrolments.map((enrolment, idx) => {
            const course = enrolment.course;
            const totalLessons = course.modules.reduce(
              (acc, m) => acc + m._count.lessons,
              0
            );

            return (
              <ScrollReveal key={enrolment.id} delay={idx * 80} direction="cinema">
                <Tilt3DCard intensity={6} className="h-full rounded-2xl">
                  <Card className="flex flex-col group h-full glass-card">
                    <div className="relative h-40 w-full bg-slate-800 overflow-hidden">
                      <Image
                        src={course.thumbnailUrl}
                        alt={course.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                      <div className="absolute top-3 right-3">
                        <Badge variant="brand">{course.category}</Badge>
                      </div>
                    </div>

                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-1 group-hover:text-indigo-300 transition-colors">
                        {course.title}
                      </CardTitle>
                      <CardDescription className="text-xs line-clamp-2">
                        {course.subtitle}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="mt-auto space-y-3">
                      <div className="flex justify-between items-center text-xs text-slate-400">
                        <span className="font-mono text-indigo-300">{enrolment.progressRate}% Completed</span>
                        <span>{totalLessons} Lessons Total</span>
                      </div>

                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-2 rounded-full transition-all duration-500 progress-bar-animated"
                          style={{ width: `${Math.max(5, enrolment.progressRate)}%` }}
                        />
                      </div>
                    </CardContent>

                    <CardFooter className="pt-4 mt-auto border-t border-slate-800">
                      <div className="text-xs text-slate-500">
                        Enrolled {new Date(enrolment.enrolledAt).toLocaleDateString()}
                      </div>
                      <Link href={`/dashboard/learning/${course.id}`}>
                        <Button size="sm" className="btn-shimmer">
                          Resume Course
                          <Play className="w-3.5 h-3.5 ml-1" />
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
  );
}
