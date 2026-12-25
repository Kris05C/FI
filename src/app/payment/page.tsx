
import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { PaymentView } from "./payment-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string; planId?: string; interval?: string }>;
}) {
  const params = await searchParams;
  const user = await getSessionUser();
  if (!user) {
    const qs = new URLSearchParams();
    if (params.courseId) qs.set("courseId", params.courseId);
    if (params.planId) qs.set("planId", params.planId);
    if (params.interval) qs.set("interval", params.interval);
    const target = qs.toString() ? `/payment?${qs.toString()}` : "/payment";
    redirect(`/auth/signin?redirect=${encodeURIComponent(target)}`);
  }

  let item: {
    type: "COURSE" | "PLAN_SUBSCRIPTION";
    id: string;
    title: string;
    description: string;
    pricePaise: number;
    interval?: string;
    thumbnail?: string;
  } | null = null;

  if (params.courseId) {
    const course = await prisma.course.findUnique({
      where: { id: params.courseId, published: true },
    });
    if (!course) redirect("/courses");

    // Check if already enrolled
    const existing = await prisma.enrolment.findUnique({
      where: {
        userId_courseId: { userId: user.id, courseId: course.id },
      },
    });
    if (existing) redirect(`/dashboard/learning/${course.id}`);

    item = {
      type: "COURSE",
      id: course.id,
      title: course.title,
      description: course.subtitle,
      pricePaise: course.pricePaise,
      thumbnail: course.thumbnailUrl,
    };
  } else if (params.planId) {
    const plan = await prisma.plan.findUnique({
      where: { id: params.planId, active: true },
    });
    if (!plan) redirect("/pricing");

    const interval = params.interval === "YEARLY" ? "YEARLY" : "MONTHLY";
    const pricePaise =
      interval === "YEARLY" ? plan.yearlyPricePaise : plan.monthlyPricePaise;
    if (pricePaise <= 0) {
      redirect("/dashboard/ai-plan");
    }

    item = {
      type: "PLAN_SUBSCRIPTION",
      id: plan.id,
      title: plan.name,
      description: plan.description,
      pricePaise,
      interval,
    };
  } else {
    redirect("/pricing");
  }

  return (
    <div className="relative min-h-screen bg-slate-950 flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* Animated background glow */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top radial glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] opacity-25"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(99,102,241,0.5) 0%, transparent 70%)",
          }}
        />
        {/* Bottom left accent */}
        <div
          className="absolute bottom-0 left-0 w-96 h-96 opacity-10"
          style={{
            background:
              "radial-gradient(circle, rgba(16,185,129,0.6) 0%, transparent 70%)",
          }}
        />
        {/* Bottom right accent */}
        <div
          className="absolute bottom-0 right-0 w-72 h-72 opacity-10"
          style={{
            background:
              "radial-gradient(circle, rgba(167,139,250,0.6) 0%, transparent 70%)",
          }}
        />
        {/* Dot grid overlay */}
        <div className="absolute inset-0 dot-grid opacity-20" />
      </div>

      <div className="relative w-full max-w-lg z-10">
        <PaymentView
          item={item!}
          userEmail={user.email}
          userName={user.name}
        />
      </div>
    </div>
  );
}
