import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/prisma";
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
import { Hero3DScene } from "@/components/ui/hero-3d-scene";
import { Architecture3DShowcase } from "@/components/ui/architecture-3d-showcase";
import {
  ScrollReveal,
  Tilt3DCard,
  AnimatedCounter,
  FAQAccordion,
} from "@/components/ui/motion";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Terminal,
  Clock,
  Users,
  Zap,
  BookOpen,
  TrendingUp,
  Star,
  Globe,
  Lock,
  Code2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fi – Master Full-Stack Engineering & AI",
  description:
    "Production-grade technology courses and AI-powered subscriptions for developers and engineering teams. Founded by Krishna Chaurasiya.",
};

const stats = [
  { label: "Active Learners", value: 2400, suffix: "+", icon: Users },
  { label: "Hours of Content", value: 380, suffix: "+", icon: Clock },
  { label: "Courses Published", value: 24, suffix: "+", icon: BookOpen },
  { label: "Satisfaction Rate", value: 98, suffix: "%", icon: Star },
];

const featureCards = [
  {
    icon: Terminal,
    title: "Production-Grade Curriculum",
    description:
      "Every course is built around real enterprise architectures, not toy demos. Learn what actually ships.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10 border-indigo-500/25",
  },
  {
    icon: Cpu,
    title: "AI-Powered Subscriptions",
    description:
      "Monthly AI tool access that evolves with your skills — from code review to architecture guidance.",
    color: "text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/25",
  },
  {
    icon: ShieldCheck,
    title: "14-Day Transparent Refund",
    description:
      "Risk-free learning with a clear, auditable refund lifecycle and paise-precision billing.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/25",
  },
  {
    icon: TrendingUp,
    title: "Track Your Progress",
    description:
      "Detailed analytics on lesson completion, time spent, and skill milestones — synced across devices.",
    color: "text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/25",
  },
  {
    icon: Globe,
    title: "Built for Indian Engineers",
    description:
      "INR pricing, UPI payments, GST-compliant receipts, and content tailored for modern builders.",
    color: "text-sky-400",
    bg: "bg-sky-500/10 border-sky-500/25",
  },
  {
    icon: Code2,
    title: "TypeScript & Modern Stack",
    description:
      "Every project uses TypeScript, React 19, Next.js 15, Prisma, and cloud-native patterns.",
    color: "text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/25",
  },
];

const testimonials = [
  {
    text: "Fi's curriculum is unlike anything else. The code is production-ready out of the box, with explicit policies and clean architecture throughout.",
    author: "Meera K.",
    role: "Engineering Lead",
    initials: "MK",
    color: "bg-emerald-600/30 text-emerald-300 border border-emerald-500/30",
  },
  {
    text: "The AI plan feels like having a senior engineer reviewing your pull requests in real time. Worth every rupee.",
    author: "Vikram T.",
    role: "Full-Stack Developer",
    initials: "VT",
    color: "bg-amber-600/30 text-amber-300 border border-amber-500/30",
  },
  {
    text: "I landed my first senior role after completing the cloud architecture track. The depth and quality are unmatched.",
    author: "Priya S.",
    role: "Senior Cloud Engineer",
    initials: "PS",
    color: "bg-indigo-600/30 text-indigo-300 border border-indigo-500/30",
  },
];

const faqs = [
  {
    q: "How does course access and progress tracking work?",
    a: "Once enrolled, course access is permanently unlocked on your Fi Learner account. Progress is tracked per lesson on our secure server API, allowing you to resume on any device seamlessly.",
  },
  {
    q: "What is the difference between subscription cancellation and a refund?",
    a: "Canceling a subscription prevents future recurring renewal charges while keeping your plan active until the current billing cycle expires. A refund reverses captured funds for an eligible order according to our 14-day refund policy.",
  },
  {
    q: "How are prices and payment transactions recorded?",
    a: "All financial figures are stored in integer paise (₹1 = 100 paise) to prevent floating-point discrepancies. Receipts contain masked references to safeguard user privacy.",
  },
  {
    q: "Can I use Fi with a team or organization?",
    a: "Yes! Fi's AI subscription plans scale effortlessly with engineering teams. Reach out at chaurasiyakrishn05@gmail.com or +91 7559315089 for custom team onboarding.",
  },
];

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
      {/* ══════════════════════════════════════════════
          HERO SECTION WITH INTERACTIVE 3D SCENE
      ══════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28 border-b border-slate-800/50">
        <div className="hero-glow" />
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold tracking-wide animate-fade-in badge-shine">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>Full-Stack Learning &amp; AI Subscription Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold font-display tracking-tight text-white leading-[1.1] animate-cinema delay-100">
                Master Modern{" "}
                <span className="text-animate-gradient">Engineering</span>
                <br />
                with Autonomous AI.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 animate-fade-in-up delay-200">
                Production-grade technology courses and recurring AI-powered tool
                subscriptions built for developers, students, and engineering teams.
                Founded by{" "}
                <Link href="/about" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium transition-colors">
                  Krishna Chaurasiya
                </Link>
                .
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2 animate-fade-in-up delay-300">
                <Link href="/courses" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto btn-primary-glow btn-shimmer"
                  >
                    Explore Courses
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/pricing" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    <Sparkles className="w-4 h-4 mr-2 text-indigo-400" />
                    Explore AI Plans
                  </Button>
                </Link>
                <Link href="/auth/signup" className="w-full sm:w-auto">
                  <Button variant="ghost" size="lg" className="w-full sm:w-auto text-slate-300 hover:text-white">
                    Sign Up Free →
                  </Button>
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-xs text-slate-400 animate-fade-in-up delay-400">
                {[
                  { icon: ShieldCheck, label: "14-Day Refund Lifecycle", color: "text-emerald-400" },
                  { icon: Terminal, label: "Real Production Code", color: "text-indigo-400" },
                  { icon: Zap, label: "Paise-Precision Billing", color: "text-amber-400" },
                  { icon: Lock, label: "Verified Privacy", color: "text-sky-400" },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center space-x-1.5">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive 3D Canvas & Parallax Cards */}
            <div className="lg:col-span-5 animate-scale-in delay-200">
              <Hero3DScene />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          STATS STRIP WITH 3D MONOLITH CARDS
      ══════════════════════════════════════════════ */}
      <section className="py-12 border-b border-slate-800/40 bg-slate-900/25">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-center">
            {stats.map(({ label, value, suffix, icon: Icon }, i) => (
              <ScrollReveal key={label} delay={i * 90} direction="cinema">
                <Tilt3DCard intensity={7} className="rounded-2xl">
                  <div className="p-4 rounded-2xl glass-card">
                    <Icon className="w-5 h-5 text-indigo-400 mx-auto mb-2" />
                    <div className="text-2xl sm:text-3xl font-extrabold font-display gradient-text">
                      <AnimatedCounter value={value} suffix={suffix} />
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURED COURSES WITH 3D TILT CARDS
      ══════════════════════════════════════════════ */}
      <section className="py-20 border-b border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="cinema">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-2">
                  Curated Curriculum
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
                  Featured Technology Courses
                </h2>
                <p className="mt-2 text-slate-400 max-w-xl">
                  Hand-crafted for engineers who want to build production systems, not just follow tutorials.
                </p>
              </div>
              <Link
                href="/courses"
                className="mt-4 md:mt-0 inline-flex items-center text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors group"
              >
                View all courses
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          {featuredCourses.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              Courses are being prepared. Check back soon!
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-7">
              {featuredCourses.map((course, i) => (
                <ScrollReveal key={course.id} delay={i * 120} direction="cinema">
                  <Link href={`/courses/${course.slug}`} className="group block h-full">
                    <Tilt3DCard className="h-full rounded-2xl" intensity={8}>
                      <Card className="h-full flex flex-col border-slate-800 glass-card">
                        <div className="relative h-44 w-full bg-slate-800 overflow-hidden">
                          <Image
                            src={course.thumbnailUrl}
                            alt={course.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                          <div className="absolute top-3 left-3">
                            <Badge variant="brand" className="text-[10px]">
                              {course.category}
                            </Badge>
                          </div>
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
                            <Badge variant="neutral" className="text-[10px]">
                              {course.level}
                            </Badge>
                            <span className="flex items-center bg-slate-950/80 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-slate-800">
                              <Clock className="w-3 h-3 mr-1 text-indigo-400" />
                              {course.durationHours}h
                            </span>
                          </div>
                        </div>

                        <CardHeader className="pb-3">
                          <CardTitle className="text-base leading-snug group-hover:text-indigo-300 transition-colors line-clamp-1">
                            {course.title}
                          </CardTitle>
                          <CardDescription className="text-xs line-clamp-2">
                            {course.subtitle}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="pb-3 flex-1">
                          <p className="text-xs text-slate-400 line-clamp-2">
                            Instructor: <span className="text-slate-200 font-medium">{course.instructorName}</span>
                          </p>
                        </CardContent>
                        <CardFooter className="flex items-center justify-between pt-3 mt-auto border-t border-slate-800/60">
                          <div className="flex items-baseline gap-2">
                            <div className="text-lg font-bold font-display text-white">
                              {formatPaise(course.pricePaise)}
                            </div>
                            {course.originalPricePaise > course.pricePaise && (
                              <div className="text-xs line-through text-slate-500">
                                {formatPaise(course.originalPricePaise)}
                              </div>
                            )}
                          </div>
                          <span className="text-xs text-indigo-400 group-hover:text-indigo-300 font-semibold flex items-center">
                            Explore
                            <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                          </span>
                        </CardFooter>
                      </Card>
                    </Tilt3DCard>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          INTERACTIVE 3D ARCHITECTURE BLUEPRINT
      ══════════════════════════════════════════════ */}
      <section className="py-20 border-b border-slate-800/40 bg-slate-950/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="cinema">
            <Architecture3DShowcase />
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES GRID
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-slate-950/40 border-b border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="cinema">
            <div className="text-center mb-14">
              <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-3">
                Why Fi
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
                Everything you need to level up
              </h2>
              <p className="mt-3 text-slate-400 max-w-2xl mx-auto">
                A complete learning ecosystem — from production-grade courses to AI tools that grow with you.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featureCards.map((card, i) => (
              <ScrollReveal key={card.title} delay={(i % 3) * 100} direction="cinema">
                <Tilt3DCard intensity={7} className="h-full rounded-2xl">
                  <div className="h-full p-6 rounded-2xl glass-card hover:border-indigo-500/35 transition-colors">
                    <div className={`w-11 h-11 rounded-xl border ${card.bg} flex items-center justify-center mb-4`}>
                      <card.icon className={`w-5 h-5 ${card.color}`} />
                    </div>
                    <h3 className="text-base font-semibold font-display text-white mb-2">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          AI PLAN CTA
      ══════════════════════════════════════════════ */}
      {popularPlan && (
        <section className="py-20 border-b border-slate-800/40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollReveal direction="scale">
              <Tilt3DCard intensity={5} className="rounded-3xl">
                <div className="relative p-8 sm:p-12 rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-indigo-950/55 via-slate-900/85 to-slate-950 overflow-hidden border-scan shadow-2xl">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.18),transparent)] pointer-events-none" />
                  <div className="relative z-10">
                    <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-5 badge-shine">
                      <Sparkles className="w-3.5 h-3.5 animate-bounce-soft" />
                      <span>Most Popular — {popularPlan.name}</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold font-display text-white mb-3 tracking-tight">
                      Supercharge your learning with AI
                    </h2>
                    <p className="text-slate-300 text-base mb-4 max-w-xl mx-auto">
                      Get AI-powered code review, architecture guidance, and pair-programming — metered transparently with predictable monthly quotas.
                    </p>
                    <div className="text-3xl sm:text-4xl font-extrabold font-display text-white mb-6">
                      <span className="text-animate-gradient">
                        {formatPaise(popularPlan.monthlyPricePaise)}
                      </span>
                      <span className="text-sm font-normal text-slate-400">/month</span>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Link href="/pricing">
                        <Button
                          size="lg"
                          className="btn-primary-glow btn-shimmer w-full sm:w-auto"
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Start AI Plan
                        </Button>
                      </Link>
                      <Link href="/pricing">
                        <Button variant="outline" size="lg" className="w-full sm:w-auto">
                          Compare All Plans
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════ */}
      <section className="py-20 bg-slate-950/40 border-b border-slate-800/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="cinema">
            <div className="text-center mb-12">
              <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-3">
                Learner Stories
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
                What engineers are saying
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.author} delay={i * 120} direction="cinema">
                <Tilt3DCard intensity={7} className="h-full rounded-2xl">
                  <div className="h-full glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex mb-3">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star key={j} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed italic mb-5">
                        &ldquo;{t.text}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center space-x-3 pt-3 border-t border-slate-800/60">
                      <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center font-bold text-xs`}>
                        {t.initials}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">{t.author}</div>
                        <div className="text-xs text-slate-400">{t.role}</div>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FAQ ACCORDION
      ══════════════════════════════════════════════ */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="cinema">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-slate-400 mt-2 text-sm">
                Answers about courses, AI subscriptions, and billing integrity.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <FAQAccordion items={faqs} />
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════════ */}
      <section className="py-20 border-t border-slate-800/40 relative overflow-hidden">
        <div className="hero-glow opacity-55" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <ScrollReveal direction="cinema">
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white mb-4 tracking-tight">
              Ready to build production-grade systems?
            </h2>
            <p className="text-slate-400 mb-8 text-base">
              Join thousands of engineers levelling up with Fi — start for free today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  className="btn-primary-glow btn-shimmer w-full sm:w-auto"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
