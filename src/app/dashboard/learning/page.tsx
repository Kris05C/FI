import React from "react";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Clock, Play, BookOpen, CheckCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyLearningPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const enrolments = await prisma.enrolment.findMany({
    where: { userId: user.id },
    include: {
      course: {
        include: {
          modules: {
            include: { lessons: true },
          },
        },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          My Enrolled Courses
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Continue your engineering curriculum, mark completed lessons, and earn course certificates.
        </p>
      </div>

      {enrolments.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No courses enrolled yet</h3>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Browse our course catalogue to find production-grade engineering courses and start learning.
          </p>
          <div className="pt-2">
            <Link href="/courses">
              <Button size="md">Explore Courses</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrolments.map((enrolment) => {
            const course = enrolment.course;
            const totalLessons = course.modules.reduce(
              (acc, m) => acc + m.lessons.length,
              0
            );

            return (
              <Card key={enrolment.id} className="flex flex-col group">
                <div className="relative h-40 w-full bg-slate-800 overflow-hidden">
                  <Image
                    src={course.thumbnailUrl}
                    alt={course.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge variant="brand">{course.category}</Badge>
                  </div>
                </div>

                <CardHeader>
                  <CardTitle className="text-lg line-clamp-1">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-xs line-clamp-2">
                    {course.subtitle}
                  </CardDescription>
                </CardHeader>

                <CardContent className="mt-auto space-y-3">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>{enrolment.progressRate}% Completed</span>
                    <span>{totalLessons} Lessons Total</span>
                  </div>

                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(5, enrolment.progressRate)}%` }}
                    />
                  </div>
                </CardContent>

                <CardFooter className="pt-4 mt-auto border-t border-slate-800">
                  <div className="text-xs text-slate-500">
                    Enrolled {new Date(enrolment.enrolledAt).toLocaleDateString()}
                  </div>
                  <Link href={`/dashboard/learning/${course.id}`}>
                    <Button size="sm">
                      Resume Course
                      <Play className="w-3.5 h-3.5 ml-1" />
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
