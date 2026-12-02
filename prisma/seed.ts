import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database for FI platform...");

  // 1. Clean existing seed data
  await prisma.webhookEvent.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.refundTransaction.deleteMany();
  await prisma.refundRequest.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.usageRecord.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.enrolment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash("Password123!", salt);

  // 2. Users: Admin, Content Manager, Learner
  const adminUser = await prisma.user.create({
    data: {
      email: "chaurasiyakrishn05@gmail.com",
      name: "Krishna Chaurasiya",
      role: "ADMIN",
      passwordHash: defaultPasswordHash,
      emailVerifiedAt: new Date(),
    },
  });

  const managerUser = await prisma.user.create({
    data: {
      email: "curriculum@fi.local",
      name: "Sarah Content Lead",
      role: "CONTENT_MANAGER",
      passwordHash: defaultPasswordHash,
      emailVerifiedAt: new Date(),
    },
  });

  const learnerUser = await prisma.user.create({
    data: {
      email: "learner@fi.local",
      name: "Alex Developer",
      role: "LEARNER",
      passwordHash: defaultPasswordHash,
      emailVerifiedAt: new Date(),
    },
  });

  console.log("✓ Created initial users (Admin: Krishna Chaurasiya)");

  // 3. AI Subscription Plans
  const plansData = [
    {
      slug: "free",
      name: "Free Explorer",
      description: "Get started with fundamental AI access and course community discussions.",
      monthlyPricePaise: 0,
      yearlyPricePaise: 0,
      monthlyQuotaUnits: 100,
      popular: false,
      featuresJson: JSON.stringify([
        "100 AI interaction tokens/mo",
        "Community course forums access",
        "Public code playground",
        "Standard latency response",
      ]),
    },
    {
      slug: "starter",
      name: "Starter AI",
      description: "Ideal for individual students practicing daily with intelligent coding assistance.",
      monthlyPricePaise: 99900, // ₹999.00
      yearlyPricePaise: 999000, // ₹9,990.00
      monthlyQuotaUnits: 1000,
      popular: false,
      featuresJson: JSON.stringify([
        "1,000 AI coding queries/mo",
        "Interactive error debugging",
        "Course exercise hints & checks",
        "Email support (24-48h response)",
      ]),
    },
    {
      slug: "pro",
      name: "Pro Engineer",
      description: "For professional developers and engineers building full-stack applications.",
      monthlyPricePaise: 249900, // ₹2,499.00
      yearlyPricePaise: 2499000, // ₹24,990.00
      monthlyQuotaUnits: 5000,
      popular: true,
      featuresJson: JSON.stringify([
        "5,000 AI coding & architecture queries/mo",
        "Full repository code review & security scans",
        "All course companion agents",
        "Priority latency & high availability",
        "Priority support (<12h response)",
      ]),
    },
    {
      slug: "professional",
      name: "Professional Engineer",
      description: "For senior engineers and tech leads needing high-volume AI assistance.",
      monthlyPricePaise: 399900, // ₹3,999.00
      yearlyPricePaise: 3999000, // ₹39,990.00
      monthlyQuotaUnits: 12000,
      popular: false,
      featuresJson: JSON.stringify([
        "12,000 AI coding & architecture queries/mo",
        "Advanced security & compliance scans",
        "Dedicated onboarding engineer",
        "Priority support (<4h response)",
      ]),
    },
    {
      slug: "team",
      name: "Team & Enterprise",
      description: "Shared centralized billing and high-throughput quotas for engineering teams.",
      monthlyPricePaise: 799900, // ₹7,999.00
      yearlyPricePaise: 7999000, // ₹79,990.00
      monthlyQuotaUnits: 25000,
      popular: false,
      featuresJson: JSON.stringify([
        "25,000 shared team AI tokens/mo",
        "Up to 10 seat access licenses",
        "Centralized billing & invoices",
        "Custom course learning paths",
        "Dedicated onboarding & Slack channel",
      ]),
    },
  ];

  const createdPlans: Record<string, any> = {};
  for (const p of plansData) {
    createdPlans[p.slug] = await prisma.plan.create({ data: p });
  }
  console.log("✓ Created 4 AI subscription plans");

  // 4. Technology Courses
  const c1 = await prisma.course.create({
    data: {
      slug: "full-stack-ai-engineering",
      title: "Full-Stack AI Engineering & Agent Systems",
      subtitle: "Build modern production web applications powered by autonomous LLM agents and real-time streaming.",
      description: "Comprehensive end-to-end curriculum covering TypeScript, Next.js, FastAPI, vector search, tool calling, and background sidecars.",
      category: "Artificial Intelligence",
      level: "INTERMEDIATE",
      durationHours: 32,
      pricePaise: 499900, // ₹4,999.00
      originalPricePaise: 899900, // ₹8,999.00
      thumbnailUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
      instructorName: "Krishna Chaurasiya",
      instructorRole: "Founder & Full-Stack Architect, FI",
      instructorBio: "Systems engineer specializing in high-performance web applications and agentic workflows.",
      refundWindowDays: 14,
      published: true,
      modules: {
        create: [
          {
            title: "Module 1: Foundations of Full-Stack Architecture",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "Welcome to FI & Course Roadmap",
                  durationMinutes: 10,
                  previewable: true,
                  orderIndex: 1,
                  contentMarkdown: "# Welcome to FI\nIn this lesson we survey the core goals of modern full-stack platforms.",
                },
                {
                  title: "TypeScript Deep Dive & Strict Configuration",
                  durationMinutes: 25,
                  previewable: true,
                  orderIndex: 2,
                  contentMarkdown: "# TypeScript Strictness\nLearn proper typing, zod validation, and type-safe server actions.",
                },
                {
                  title: "Next.js 15 Server Components & Architecture",
                  durationMinutes: 35,
                  previewable: false,
                  orderIndex: 3,
                  contentMarkdown: "# Next.js 15 Server Components\nUnderstanding streaming, caching, and suspense boundaries.",
                },
              ],
            },
          },
          {
            title: "Module 2: Building Autonomous AI Agent Sidecars",
            orderIndex: 2,
            lessons: {
              create: [
                {
                  title: "Tool Calling, ReAct Loops & Schemas",
                  durationMinutes: 30,
                  previewable: false,
                  orderIndex: 1,
                  contentMarkdown: "# Agent Tool Calling\nExamine JSON schema parameter enforcement and error recovery.",
                },
                {
                  title: "Streaming Responses & Real-Time Token Generation",
                  durationMinutes: 40,
                  previewable: false,
                  orderIndex: 2,
                  contentMarkdown: "# Real-time Streaming\nImplementing WebStreams and Server-Sent Events with UI transitions.",
                },
              ],
            },
          },
        ],
      },
    },
    include: { modules: { include: { lessons: true } } },
  });

  const c2 = await prisma.course.create({
    data: {
      slug: "cloud-native-devops-kubernetes",
      title: "Cloud-Native Infrastructure, CI/CD & Kubernetes",
      subtitle: "Master multi-cloud container orchestration, GitOps workflows, zero-downtime rolling deploys, and observability.",
      description: "From Docker multi-stage builds to Kubernetes Helm charts, Prometheus alerting, and production Terraform provisioning.",
      category: "Cloud & DevOps",
      level: "ADVANCED",
      durationHours: 24,
      pricePaise: 399900, // ₹3,999.00
      originalPricePaise: 699900, // ₹6,999.00
      thumbnailUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=800&q=80",
      instructorName: "Arjun Verma",
      instructorRole: "Staff Cloud Engineer",
      refundWindowDays: 14,
      published: true,
      modules: {
        create: [
          {
            title: "Module 1: Production Docker & Microservices",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "Multi-stage Docker Builds for Node & Go",
                  durationMinutes: 20,
                  previewable: true,
                  orderIndex: 1,
                  contentMarkdown: "# Docker Multi-Stage\nMinimize image vulnerabilities and container image size.",
                },
                {
                  title: "Network Security & Rootless Containers",
                  durationMinutes: 25,
                  previewable: false,
                  orderIndex: 2,
                  contentMarkdown: "# Container Hardening\nRestricting capabilities and configuring read-only root filesystems.",
                },
              ],
            },
          },
        ],
      },
    },
    include: { modules: { include: { lessons: true } } },
  });

  const c3 = await prisma.course.create({
    data: {
      slug: "modern-react-design-systems",
      title: "Modern React 19, Design Systems & High-Perf UI",
      subtitle: "Craft accessible, high-performance UI components, design tokens, micro-interactions, and responsive layouts.",
      description: "Step-by-step masterclass on WCAG 2.2 AA accessibility, Tailwind CSS tokens, state management, and interaction design.",
      category: "Frontend Engineering",
      level: "BEGINNER",
      durationHours: 18,
      pricePaise: 299900, // ₹2,999.00
      originalPricePaise: 499900, // ₹4,999.00
      thumbnailUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
      instructorName: "Priya Nair",
      instructorRole: "Principal UI/UX Designer",
      refundWindowDays: 14,
      published: true,
      modules: {
        create: [
          {
            title: "Module 1: Design Tokens & Typography",
            orderIndex: 1,
            lessons: {
              create: [
                {
                  title: "Creating Scaleable Design Tokens",
                  durationMinutes: 15,
                  previewable: true,
                  orderIndex: 1,
                  contentMarkdown: "# Design Tokens\nSetting up colors, typography scales, shadows, and spacing.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("✓ Created 3 Technology Courses with modules and lessons");

  // 5. Enrolment for Learner
  const firstLessonC1 = c1.modules[0].lessons[0];
  const enrolment = await prisma.enrolment.create({
    data: {
      userId: learnerUser.id,
      courseId: c1.id,
      progressRate: 50,
      progress: {
        create: [
          {
            lessonId: firstLessonC1.id,
            completed: true,
            completedAt: new Date(),
          },
        ],
      },
    },
  });

  // 6. Active Subscription for Learner
  const subscription = await prisma.subscription.create({
    data: {
      userId: learnerUser.id,
      planId: createdPlans["pro"].id,
      interval: "MONTHLY",
      status: "ACTIVE",
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      cancelAtPeriodEnd: false,
    },
  });

  // 7. Usage records
  await prisma.usageRecord.create({
    data: {
      userId: learnerUser.id,
      subscriptionId: subscription.id,
      serviceName: "AI_CODE_ANALYSIS",
      unitsConsumed: 240,
    },
  });

  // 8. Completed demo order and receipt
  const order1 = await prisma.order.create({
    data: {
      publicOrderId: "ORD-2026-78219",
      userId: learnerUser.id,
      itemType: "COURSE",
      currency: "INR",
      grossAmountPaise: 499900,
      taxAmountPaise: 76256, // Math.round((499900 * 18) / 118)
      netAmountPaise: 423644,
      status: "COMPLETED",
      isDemo: true,
      items: {
        create: [
          {
            title: c1.title,
            courseId: c1.id,
            pricePaise: 499900,
          },
        ],
      },
      payments: {
        create: [
          {
            provider: "DEMO_SANDBOX",
            providerOrderId: "demo_order_ORD-2026-78219",
            providerPaymentId: "demo_pay_ORD-2026-78219",
            paymentMethod: "UPI",
            maskedReference: "alex***@oksbi",
            status: "SUCCESS",
            signatureVerified: true,
            capturedAt: new Date(),
          },
        ],
      },
    },
  });

  // 9. Second demo order with refund under review
  const order2 = await prisma.order.create({
    data: {
      publicOrderId: "ORD-2026-55102",
      userId: learnerUser.id,
      itemType: "COURSE",
      currency: "INR",
      grossAmountPaise: 399900,
      taxAmountPaise: 61002,
      netAmountPaise: 338898,
      status: "COMPLETED",
      isDemo: true,
      items: {
        create: [
          {
            title: c2.title,
            courseId: c2.id,
            pricePaise: 399900,
          },
        ],
      },
      payments: {
        create: [
          {
            provider: "DEMO_SANDBOX",
            providerOrderId: "demo_order_ORD-2026-55102",
            providerPaymentId: "demo_pay_ORD-2026-55102",
            paymentMethod: "CARD",
            maskedReference: "•••• 4242",
            status: "SUCCESS",
            signatureVerified: true,
            capturedAt: new Date(),
          },
        ],
      },
    },
  });

  const refundReq = await prisma.refundRequest.create({
    data: {
      publicRefundId: "REF-2026-00412",
      orderId: order2.id,
      userId: learnerUser.id,
      amountPaise: 399900,
      reason: "Accidental duplicate enrolment by company purchasing department",
      details: "DEMO: Requested refund within the 14-day window.",
      status: "under_review",
    },
  });

  // 10. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: learnerUser.id,
        title: "Welcome to Full-Stack AI Engineering!",
        message: "Your enrolment in Full-Stack AI Engineering is confirmed. Start Module 1 anytime.",
        type: "PURCHASE",
        linkUrl: `/dashboard/learning/${c1.id}`,
      },
      {
        userId: learnerUser.id,
        title: "Refund Request Received",
        message: `Your refund request ${refundReq.publicRefundId} is currently under review by our support team.`,
        type: "REFUND_UPDATE",
        linkUrl: "/dashboard/refunds",
      },
    ],
  });

  // 11. Support Ticket
  await prisma.supportTicket.create({
    data: {
      publicTicketId: "TICK-9021",
      userId: learnerUser.id,
      name: "Alex Developer",
      email: "learner@fi.local",
      category: "REFUND",
      subject: "Status check on refund REF-2026-00412",
      message: "Hello team, just checking the processing timeline for my duplicate order refund.",
      status: "IN_PROGRESS",
    },
  });

  // 12. Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: adminUser.id,
      action: "COURSE_UPDATE",
      resource: "Course",
      targetId: c1.id,
      details: JSON.stringify({ field: "refundWindowDays", previous: 7, updated: 14 }),
      ipAddress: "127.0.0.1",
    },
  });

  console.log("✓ Created orders, refund request, notifications, and audit records.");
  console.log("🎉 Seed finished successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
