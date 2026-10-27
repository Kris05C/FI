import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/db/prisma";
import { formatPaise } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Layers,
  Terminal,
  Clock,
  CheckCircle2,
  Users,
  Award,
  Zap,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredCourses = await prisma.course.findMany({
    where: { published: true },
    take: 3,
    orderBy: { createdAt: "desc" },
  });

  const popularPlan = await prisma.plan.findUnique({
    where: { slug: "pro" },
  });

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 border-b border-slate-850">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full-Stack Learning & AI Subscription Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Master Modern Engineering with <span className="text-indigo-400">Autonomous AI</span>.
            </h1>

            <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Production-grade technology courses and recurring AI-powered tool subscriptions built for developers, students, and engineering teams.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/courses">
                <Button size="lg" className="w-full sm:w-auto">
                  Explore Courses
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  <Sparkles className="w-4 h-4 mr-2 text-indigo-400" />
                  Explore AI Plans
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Transparent 14-Day Refund Lifecycle</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Terminal className="w-4 h-4 text-indigo-400" />
                <span>Real-World Production Architectures</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Accurate Paise-Precision Billing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-20 bg-slate-950/40 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-2">
                Curated Curriculum
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Featured Technology Courses
              </h2>
            </div>
            <Link href="/courses" className="mt-4 md:mt-0 text-sm text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center">
              View all courses
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredCourses.map((course) => (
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
                      {course.durationHours} Hours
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
                    <Button variant="secondary" size="sm">
                      Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Subscriptions Overview */}
      <section className="py-20 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
                <Cpu className="w-3.5 h-3.5" />
                <span>Integrated AI Quota Metering</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Supercharge Your Learning with FI AI Subscriptions.
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Connect directly with smart coding assistants and code reviewers configured specifically for your coursework. Transparent server-side token limits ensure predictable costs with no surprise fees.
              </p>

              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300">
                    <strong>Real-time Code Analysis:</strong> Instant debugging and architectural recommendations.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300">
                    <strong>Server-Enforced Quotas:</strong> Metered monthly limits with easy upgrades and immediate cancellation.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300">
                    <strong>Clear Renewal Disclosures:</strong> Full visibility into upcoming renewals and receipt downloads.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/pricing">
                  <Button size="lg">
                    Compare All 4 Plans
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Popular Plan Showcase Card */}
            {popularPlan && (
              <div className="bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-950 border-2 border-indigo-500/40 rounded-2xl p-8 shadow-2xl relative">
                <div className="absolute -top-3.5 right-6">
                  <Badge variant="brand" className="px-3 py-1 text-xs uppercase tracking-wider font-bold">
                    Most Popular
                  </Badge>
                </div>

                <div className="text-sm font-semibold uppercase tracking-wider text-indigo-400">
                  {popularPlan.name}
                </div>
                <div className="mt-2 text-3xl font-extrabold text-white">
                  {formatPaise(popularPlan.monthlyPricePaise)}
                  <span className="text-sm font-normal text-slate-400"> / month</span>
                </div>
                <p className="text-sm text-slate-400 mt-2">
                  {popularPlan.description}
                </p>

                <div className="my-6 border-t border-slate-800" />

                <div className="space-y-3">
                  {JSON.parse(popularPlan.featuresJson).map((feat: string, i: number) => (
                    <div key={i} className="flex items-center space-x-2 text-sm text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8">
                  <Link href="/pricing">
                    <Button variant="primary" size="lg" className="w-full">
                      Subscribe to {popularPlan.name}
                    </Button>
                  </Link>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Cancel anytime from your dashboard. Renews monthly.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-950/40 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Trusted by Engineers & Teams
            </h2>
            <p className="text-slate-400 mt-2 text-sm">
              Authentic reviews from professionals mastering technology on FI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <p className="text-sm text-slate-300 leading-relaxed italic">
                "The Full-Stack AI Engineering curriculum gave our team the exact patterns we needed to deploy agentic tools with server-side rate limits."
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-indigo-600/30 flex items-center justify-center font-bold text-indigo-400 text-xs">
                  RS
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Rohit Sen</div>
                  <div className="text-xs text-slate-400">Senior Cloud Architect</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <p className="text-sm text-slate-300 leading-relaxed italic">
                "FI's refund and transaction transparency is unmatched. Clear receipt breakdowns, explicit policies, and clean code throughout."
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-emerald-600/30 flex items-center justify-center font-bold text-emerald-400 text-xs">
                  MK
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Meera K.</div>
                  <div className="text-xs text-slate-400">Engineering Lead</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <p className="text-sm text-slate-300 leading-relaxed italic">
                "The AI plan integration feels like an actual senior engineer reviewing your pull requests in real time. Worth every rupee."
              </p>
              <div className="mt-6 flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-amber-600/30 flex items-center justify-center font-bold text-amber-400 text-xs">
                  VT
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">Vikram T.</div>
                  <div className="text-xs text-slate-400">Full-Stack Developer</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-400 mt-2 text-sm">
              Answers regarding courses, AI subscriptions, and billing integrity.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-base font-semibold text-white">
                How does course access and progress tracking work?
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Once enrolled, course access is permanently unlocked on your FI Learner account. Progress is tracked per lesson on our secure server API, allowing you to resume on any device seamlessly.
              </p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-base font-semibold text-white">
                What is the difference between subscription cancellation and a refund?
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Canceling a subscription prevents future recurring renewal charges while keeping your plan active until the current billing cycle expires. A refund reverses captured funds for an eligible order according to our 14-day refund policy.
              </p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
              <h3 className="text-base font-semibold text-white">
                How are prices and payment transactions recorded?
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                All financial figures are stored in integer paise (₹1 = 100 paise) to prevent floating-point discrepancies. Receipts contain masked references (e.g. UPI handles or card last-4) to safeguard user privacy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
