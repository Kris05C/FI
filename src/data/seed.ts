/**
 * Database seed script.
 * Run with: npx ts-node --project tsconfig.json -e "require('./src/data/seed.ts')"
 * Or via: npx prisma db seed
 *
 * This file seeds:
 * - All subscription Plans (including new "Professional" plan)
 * - Sample courses across all categories and levels
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ─── Plans ────────────────────────────────────────────────────────────────

  const plans = [
    {
      slug: "free",
      name: "Free Explorer",
      description: "Get started with basic AI-assisted learning at zero cost.",
      monthlyPricePaise: 0,
      yearlyPricePaise: 0,
      monthlyQuotaUnits: 100,
      featuresJson: JSON.stringify([
        "100 AI units / month",
        "Community forum support",
        "Access to free course previews",
        "Basic progress tracking",
      ]),
      popular: false,
      active: true,
    },
    {
      slug: "starter",
      name: "Starter AI",
      description: "Perfect for individual learners getting serious about AI-assisted coding.",
      monthlyPricePaise: 99900,
      yearlyPricePaise: 999000,
      monthlyQuotaUnits: 1000,
      featuresJson: JSON.stringify([
        "1,000 AI units / month",
        "Automated code review",
        "48-hour email support SLA",
        "Basic progress analytics",
        "Certificate generation",
      ]),
      popular: false,
      active: true,
    },
    {
      slug: "pro",
      name: "Pro Engineer",
      description: "For professional developers who need deep AI integration and fast support.",
      monthlyPricePaise: 249900,
      yearlyPricePaise: 2499000,
      monthlyQuotaUnits: 5000,
      featuresJson: JSON.stringify([
        "5,000 AI units / month",
        "Automated code review",
        "Full repository security scan",
        "< 12-hour support SLA",
        "Advanced progress analytics",
        "Priority certificate processing",
        "AI learning path generation",
      ]),
      popular: true,
      active: true,
    },
    {
      slug: "professional",
      name: "Professional Engineer",
      description: "For senior engineers and tech leads who need maximum AI quota and dedicated assistance.",
      monthlyPricePaise: 399900,
      yearlyPricePaise: 3999000,
      monthlyQuotaUnits: 12000,
      featuresJson: JSON.stringify([
        "12,000 AI units / month",
        "Everything in Pro Engineer",
        "Priority support with < 4-hour SLA",
        "Advanced security & compliance scan",
        "Custom AI integration support",
        "Dedicated onboarding engineer",
        "Team usage reports (up to 3 seats)",
        "Branded certificate with verification",
      ]),
      popular: false,
      active: true,
    },
    {
      slug: "team",
      name: "Team Enterprise",
      description: "For engineering teams needing centralized billing, high quotas, and dedicated Slack support.",
      monthlyPricePaise: 799900,
      yearlyPricePaise: 7999000,
      monthlyQuotaUnits: 25000,
      featuresJson: JSON.stringify([
        "25,000 AI units / month",
        "Everything in Professional",
        "Dedicated Slack channel support (1-hour SLA)",
        "Centralized team invoicing & GST billing",
        "Unlimited team seats",
        "Role-based access control",
        "Custom course licensing",
        "Quarterly engineering review calls",
      ]),
      popular: false,
      active: true,
    },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
    console.log(`  ✓ Plan: ${plan.name}`);
  }

  // ─── Courses ──────────────────────────────────────────────────────────────

  const courses = [
    // ── Artificial Intelligence ──────────────────────────
    {
      slug: "full-stack-ai-engineering",
      title: "Full-Stack AI Engineering",
      subtitle: "Build production LLM pipelines, agents, and RAG systems from scratch.",
      description:
        "A comprehensive guide to building AI-powered applications using modern frameworks. You will implement LLM pipelines, RAG architectures, autonomous agent loops, and server-enforced quota metering — all backed by real production code.",
      category: "Artificial Intelligence",
      level: "ADVANCED",
      durationHours: 32,
      pricePaise: 499900,
      originalPricePaise: 799900,
      thumbnailUrl: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80",
      instructorName: "Arjun Mehta",
      instructorRole: "Principal AI Engineer",
      instructorBio:
        "Arjun has shipped AI systems at scale across fintech and edtech, with deep expertise in LLM orchestration and safety guardrails.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "LLM Foundations & API Patterns",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Token Economics & Context Windows", orderIndex: 0, durationMinutes: 20, previewable: true },
                { title: "Prompt Engineering for Production", orderIndex: 1, durationMinutes: 25, previewable: false },
                { title: "Streaming Responses & SSE", orderIndex: 2, durationMinutes: 18, previewable: false },
              ],
            },
          },
          {
            title: "RAG Pipeline Architecture",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Vector Databases & Embeddings", orderIndex: 0, durationMinutes: 30, previewable: true },
                { title: "Retrieval-Augmented Generation", orderIndex: 1, durationMinutes: 35, previewable: false },
                { title: "Chunking Strategies & Reranking", orderIndex: 2, durationMinutes: 22, previewable: false },
              ],
            },
          },
          {
            title: "Autonomous Agent Loops",
            orderIndex: 2,
            lessons: {
              create: [
                { title: "ReAct & Tool-Use Patterns", orderIndex: 0, durationMinutes: 28, previewable: false },
                { title: "Multi-Agent Orchestration", orderIndex: 1, durationMinutes: 32, previewable: false },
              ],
            },
          },
        ],
      },
    },
    {
      slug: "ai-safety-and-alignment-engineering",
      title: "AI Safety & Alignment Engineering",
      subtitle: "Design guardrails, red-team LLMs, and implement responsible AI practices.",
      description:
        "Deep dive into AI safety techniques used at frontier labs. Covers Constitutional AI, RLHF, adversarial prompting, output filtering, and policy-compliant deployment pipelines.",
      category: "Artificial Intelligence",
      level: "PROFESSIONAL",
      durationHours: 24,
      pricePaise: 599900,
      originalPricePaise: 899900,
      thumbnailUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
      instructorName: "Priya Nair",
      instructorRole: "AI Safety Researcher",
      instructorBio:
        "Priya leads AI safety research at a top ML lab, focusing on alignment, red-teaming methodologies, and responsible deployment.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Foundations of AI Safety",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Why Alignment Matters", orderIndex: 0, durationMinutes: 20, previewable: true },
                { title: "Constitutional AI Deep Dive", orderIndex: 1, durationMinutes: 30, previewable: false },
              ],
            },
          },
          {
            title: "Red-Teaming & Adversarial Testing",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Prompt Injection Attacks", orderIndex: 0, durationMinutes: 25, previewable: false },
                { title: "Jailbreaking Techniques & Defenses", orderIndex: 1, durationMinutes: 28, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Cloud & DevOps ────────────────────────────────────
    {
      slug: "kubernetes-production-mastery",
      title: "Kubernetes Production Mastery",
      subtitle: "Deploy, scale, and observe production workloads on Kubernetes.",
      description:
        "From cluster provisioning to advanced traffic management, this course covers everything you need to run Kubernetes confidently in production. Includes Helm, GitOps, Istio service mesh, and cost-optimization strategies.",
      category: "Cloud & DevOps",
      level: "ADVANCED",
      durationHours: 28,
      pricePaise: 449900,
      originalPricePaise: 699900,
      thumbnailUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
      instructorName: "Suresh Kumar",
      instructorRole: "Staff DevOps Engineer",
      instructorBio:
        "Suresh manages multi-cloud Kubernetes clusters serving millions of requests per day, with specializations in cost and reliability engineering.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Cluster Architecture & Networking",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Nodes, Pods, and Namespaces", orderIndex: 0, durationMinutes: 22, previewable: true },
                { title: "CNI Plugins & Network Policies", orderIndex: 1, durationMinutes: 28, previewable: false },
              ],
            },
          },
          {
            title: "GitOps with Argo CD",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Declarative Deployments", orderIndex: 0, durationMinutes: 20, previewable: false },
                { title: "Rollout Strategies & Canary Releases", orderIndex: 1, durationMinutes: 25, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Frontend Engineering ──────────────────────────────
    {
      slug: "react-architecture-patterns",
      title: "React Architecture Patterns",
      subtitle: "Master scalable component design, state management, and performance.",
      description:
        "Production-grade React architectures taught through a real e-commerce SPA. Covers compound components, server components, Zustand, React Query, virtualization, and code-splitting.",
      category: "Frontend Engineering",
      level: "INTERMEDIATE",
      durationHours: 20,
      pricePaise: 349900,
      originalPricePaise: 549900,
      thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
      instructorName: "Divya Patel",
      instructorRole: "Senior Frontend Engineer",
      instructorBio:
        "Divya has built highly interactive React applications at fintech startups with stringent performance budgets and accessibility requirements.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Component Design Patterns",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Compound Component Pattern", orderIndex: 0, durationMinutes: 18, previewable: true },
                { title: "Render Props vs. Hooks", orderIndex: 1, durationMinutes: 20, previewable: false },
              ],
            },
          },
          {
            title: "State Architecture",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Zustand Store Design", orderIndex: 0, durationMinutes: 22, previewable: false },
                { title: "React Query & Server State", orderIndex: 1, durationMinutes: 25, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Data Engineering ──────────────────────────────────
    {
      slug: "data-pipeline-engineering-kafka",
      title: "Data Pipeline Engineering with Apache Kafka",
      subtitle: "Build fault-tolerant streaming pipelines for real-world data platforms.",
      description:
        "Learn to design and operate high-throughput data pipelines using Apache Kafka. Topics include producers, consumers, Kafka Streams, schema registry, exactly-once semantics, and operational monitoring.",
      category: "Data Engineering",
      level: "ADVANCED",
      durationHours: 26,
      pricePaise: 479900,
      originalPricePaise: 749900,
      thumbnailUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
      instructorName: "Karthik Rao",
      instructorRole: "Principal Data Engineer",
      instructorBio:
        "Karthik designs data platforms processing billions of events per day, specializing in Kafka ecosystem and stream processing.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Kafka Fundamentals",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Topics, Partitions & Offsets", orderIndex: 0, durationMinutes: 22, previewable: true },
                { title: "Producer & Consumer Deep Dive", orderIndex: 1, durationMinutes: 28, previewable: false },
                { title: "Consumer Groups & Rebalancing", orderIndex: 2, durationMinutes: 20, previewable: false },
              ],
            },
          },
          {
            title: "Kafka Streams & KSQL",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Stateless Transformations", orderIndex: 0, durationMinutes: 25, previewable: false },
                { title: "Stateful Aggregations & Windowing", orderIndex: 1, durationMinutes: 30, previewable: false },
              ],
            },
          },
          {
            title: "Reliability & Operations",
            orderIndex: 2,
            lessons: {
              create: [
                { title: "Exactly-Once Semantics", orderIndex: 0, durationMinutes: 20, previewable: false },
                { title: "Monitoring with Prometheus & Grafana", orderIndex: 1, durationMinutes: 18, previewable: false },
              ],
            },
          },
        ],
      },
    },
    {
      slug: "real-time-analytics-flink-spark",
      title: "Real-Time Analytics with Flink & Spark",
      subtitle: "Design enterprise-grade streaming analytics and batch processing architectures.",
      description:
        "Professional-level course covering Apache Flink for stateful stream processing and Apache Spark for large-scale batch analytics. Includes Delta Lake, Iceberg, and lakehouse architecture patterns.",
      category: "Data Engineering",
      level: "PROFESSIONAL",
      durationHours: 30,
      pricePaise: 549900,
      originalPricePaise: 849900,
      thumbnailUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
      instructorName: "Ananya Krishnan",
      instructorRole: "Distinguished Data Architect",
      instructorBio:
        "Ananya architects petabyte-scale lakehouse platforms and has contributed to Apache Flink and Delta Lake open source projects.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Apache Flink Core",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "DataStream API Fundamentals", orderIndex: 0, durationMinutes: 28, previewable: true },
                { title: "Checkpointing & State Backends", orderIndex: 1, durationMinutes: 32, previewable: false },
              ],
            },
          },
          {
            title: "Lakehouse Architecture",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Delta Lake & ACID Transactions", orderIndex: 0, durationMinutes: 25, previewable: false },
                { title: "Iceberg Table Format", orderIndex: 1, durationMinutes: 22, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Cybersecurity ─────────────────────────────────────
    {
      slug: "ethical-hacking-penetration-testing",
      title: "Ethical Hacking & Penetration Testing",
      subtitle: "Learn to think like an attacker and defend systems professionally.",
      description:
        "Hands-on penetration testing course covering reconnaissance, exploitation, privilege escalation, and post-exploitation. Uses real lab environments with OWASP Top 10, Metasploit, and Burp Suite.",
      category: "Cybersecurity",
      level: "INTERMEDIATE",
      durationHours: 24,
      pricePaise: 429900,
      originalPricePaise: 699900,
      thumbnailUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
      instructorName: "Rahul Sharma",
      instructorRole: "Certified Ethical Hacker (CEH)",
      instructorBio:
        "Rahul is a security consultant who has conducted penetration tests for Fortune 500 companies and government agencies across India.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Reconnaissance & OSINT",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Passive Reconnaissance Techniques", orderIndex: 0, durationMinutes: 20, previewable: true },
                { title: "Active Scanning with Nmap", orderIndex: 1, durationMinutes: 22, previewable: false },
              ],
            },
          },
          {
            title: "Web Application Attacks",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "SQL Injection & OWASP Top 10", orderIndex: 0, durationMinutes: 28, previewable: false },
                { title: "XSS & CSRF Exploitation", orderIndex: 1, durationMinutes: 24, previewable: false },
              ],
            },
          },
        ],
      },
    },
    {
      slug: "zero-trust-network-architecture",
      title: "Zero-Trust Network Architecture",
      subtitle: "Design and implement enterprise zero-trust security frameworks.",
      description:
        "Professional course on implementing zero-trust architectures in enterprise environments. Covers SASE, micro-segmentation, identity-aware proxies, mTLS, and NIST SP 800-207 compliance.",
      category: "Cybersecurity",
      level: "PROFESSIONAL",
      durationHours: 22,
      pricePaise: 519900,
      originalPricePaise: 799900,
      thumbnailUrl: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80",
      instructorName: "Vijay Reddy",
      instructorRole: "CISO & Security Architect",
      instructorBio:
        "Vijay has designed zero-trust architectures for global banks and cloud-native enterprises, specializing in identity-centric security.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Zero-Trust Principles",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Never Trust, Always Verify", orderIndex: 0, durationMinutes: 18, previewable: true },
                { title: "NIST SP 800-207 Deep Dive", orderIndex: 1, durationMinutes: 25, previewable: false },
              ],
            },
          },
          {
            title: "Implementation Patterns",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Micro-Segmentation with Service Mesh", orderIndex: 0, durationMinutes: 28, previewable: false },
                { title: "Identity-Aware Proxy Setup", orderIndex: 1, durationMinutes: 22, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Mobile Development ────────────────────────────────
    {
      slug: "react-native-production-apps",
      title: "React Native Production Apps",
      subtitle: "Build cross-platform mobile applications with production-ready patterns.",
      description:
        "Comprehensive React Native course covering navigation, native modules, offline-first data sync, push notifications, and App Store/Play Store deployment. Uses Expo and bare workflow.",
      category: "Mobile Development",
      level: "INTERMEDIATE",
      durationHours: 22,
      pricePaise: 369900,
      originalPricePaise: 579900,
      thumbnailUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80",
      instructorName: "Neha Gupta",
      instructorRole: "Mobile Engineering Lead",
      instructorBio:
        "Neha leads mobile development at a Series B startup with apps reaching 2M+ users across iOS and Android platforms.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Navigation & State",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "React Navigation Deep Dive", orderIndex: 0, durationMinutes: 22, previewable: true },
                { title: "Zustand for Mobile State", orderIndex: 1, durationMinutes: 18, previewable: false },
              ],
            },
          },
          {
            title: "Native Integrations",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Push Notifications with FCM/APNs", orderIndex: 0, durationMinutes: 25, previewable: false },
                { title: "Offline-First with WatermelonDB", orderIndex: 1, durationMinutes: 28, previewable: false },
              ],
            },
          },
        ],
      },
    },
    {
      slug: "flutter-cross-platform-mastery",
      title: "Flutter Cross-Platform Mastery",
      subtitle: "Build beautiful, performant apps for iOS, Android, and Web with Flutter.",
      description:
        "Advanced Flutter course covering BLoC pattern, custom painting, platform channels, CI/CD pipelines for mobile, and performance profiling for smooth 60fps experiences.",
      category: "Mobile Development",
      level: "ADVANCED",
      durationHours: 26,
      pricePaise: 419900,
      originalPricePaise: 649900,
      thumbnailUrl: "https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&q=80",
      instructorName: "Amit Shah",
      instructorRole: "Google Developer Expert — Flutter",
      instructorBio:
        "Amit is a Google Developer Expert in Flutter who has shipped 20+ production apps and contributes to the Flutter open source ecosystem.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "BLoC Architecture",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Cubit vs BLoC", orderIndex: 0, durationMinutes: 20, previewable: true },
                { title: "Event-Driven State Management", orderIndex: 1, durationMinutes: 24, previewable: false },
              ],
            },
          },
          {
            title: "Advanced UI & Performance",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Custom Painters & Animations", orderIndex: 0, durationMinutes: 28, previewable: false },
                { title: "Performance Profiling with DevTools", orderIndex: 1, durationMinutes: 22, previewable: false },
              ],
            },
          },
        ],
      },
    },

    // ── Backend Systems ───────────────────────────────────
    {
      slug: "high-performance-backend-go",
      title: "High-Performance Backend Engineering with Go",
      subtitle: "Build concurrent, memory-safe, production-grade services in Go.",
      description:
        "Practical Go backend engineering covering goroutines, channels, gRPC, REST API design, database connection pooling, benchmarking, and production deployment patterns.",
      category: "Backend Systems",
      level: "ADVANCED",
      durationHours: 28,
      pricePaise: 459900,
      originalPricePaise: 719900,
      thumbnailUrl: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&q=80",
      instructorName: "Sanjay Verma",
      instructorRole: "Principal Backend Engineer",
      instructorBio:
        "Sanjay builds high-throughput Go microservices handling 500K+ RPS. He previously worked at Google and now consults for unicorn startups.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Go Concurrency Patterns",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "Goroutines & Channels", orderIndex: 0, durationMinutes: 25, previewable: true },
                { title: "Worker Pools & Semaphores", orderIndex: 1, durationMinutes: 22, previewable: false },
                { title: "Context Cancellation", orderIndex: 2, durationMinutes: 18, previewable: false },
              ],
            },
          },
          {
            title: "gRPC Service Design",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "Protobuf Schema Design", orderIndex: 0, durationMinutes: 20, previewable: false },
                { title: "Streaming RPCs", orderIndex: 1, durationMinutes: 24, previewable: false },
              ],
            },
          },
        ],
      },
    },
    {
      slug: "distributed-systems-design",
      title: "Distributed Systems Design",
      subtitle: "Master consensus protocols, CAP theorem, and large-scale system design.",
      description:
        "Professional-level distributed systems course covering Raft consensus, CRDTs, two-phase commit, eventual consistency, vector clocks, and the design of globally distributed databases like Spanner and DynamoDB.",
      category: "Backend Systems",
      level: "PROFESSIONAL",
      durationHours: 34,
      pricePaise: 599900,
      originalPricePaise: 899900,
      thumbnailUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
      instructorName: "Dr. Kavitha Iyer",
      instructorRole: "Distinguished Systems Engineer",
      instructorBio:
        "Dr. Kavitha holds a PhD in distributed systems and has designed databases used by top cloud providers. She is a frequent speaker at USENIX and VLDB.",
      published: true,
      refundWindowDays: 14,
      modules: {
        create: [
          {
            title: "Consensus & Replication",
            orderIndex: 0,
            lessons: {
              create: [
                { title: "CAP Theorem in Practice", orderIndex: 0, durationMinutes: 20, previewable: true },
                { title: "Raft Consensus Algorithm", orderIndex: 1, durationMinutes: 35, previewable: false },
                { title: "Multi-Paxos Deep Dive", orderIndex: 2, durationMinutes: 30, previewable: false },
              ],
            },
          },
          {
            title: "Distributed Storage",
            orderIndex: 1,
            lessons: {
              create: [
                { title: "LSM Trees & SSTables", orderIndex: 0, durationMinutes: 25, previewable: false },
                { title: "Google Spanner Architecture", orderIndex: 1, durationMinutes: 28, previewable: false },
              ],
            },
          },
        ],
      },
    },
  ];

  for (const courseData of courses) {
    const { modules, ...courseFields } = courseData;
    await prisma.course.upsert({
      where: { slug: courseFields.slug },
      update: {
        ...courseFields,
        modules: {
          deleteMany: {},
          create: modules.create,
        },
      },
      create: {
        ...courseFields,
        modules,
      },
    });
    console.log(`  ✓ Course: ${courseFields.title}`);
  }

    // ─── Purchases (Users, Orders, Payments, Enrolments) ────────────────────────

  // Users to be upserted
  const users = [
    {
      email: "alice@example.com",
      name: "Alice",
      password: "Course@2026",
    },
    {
      email: "bob@example.com",
      name: "Bob",
      password: "Course@2026",
    },
    {
      email: "carol@example.com",
      name: "Carol",
      password: "Course@2026",
    },
    {
      email: "dave@example.com",
      name: "Dave",
      password: "Course@2026",
    },
    {
      email: "eve@example.com",
      name: "Eve",
      password: "Course@2026",
    },
    {
      email: "frank@example.com",
      name: "Frank",
      password: "Course@2026",
    },
    {
      email: "grace@example.com",
      name: "Grace",
      password: "Course@2026",
    },
    {
      email: "heidi@example.com",
      name: "Heidi",
      password: "Course@2026",
    },
  ];

  const bcrypt = await import("bcryptjs");
  for (const u of users) {
    const hashed = await bcrypt.hash(u.password, 10);
          await prisma.user.upsert({
        where: { email: u.email },
        update: { name: u.name, passwordHash: hashed },
        create: { email: u.email, name: u.name, passwordHash: hashed, role: "LEARNER" },
      });
    console.log(`  ✓ User: ${u.email}`);
  }

  // Purchases data (order + payment + enrolment)
  const purchases = [
    {
      userEmail: "alice@example.com",
      courseSlug: "full-stack-ai-engineering",
      provider: "PHONEPE",
      paidAmountPaise: 499900,
      taxPaise: 0,
      netAmountPaise: 499900,
      upiRef: "UPI12345A",
      paymentTime: "2023-07-01T10:15:00+05:30",
    },
    {
      userEmail: "bob@example.com",
      courseSlug: "ai-safety-and-alignment-engineering",
      provider: "PHONEPE",
      paidAmountPaise: 599900,
      taxPaise: 0,
      netAmountPaise: 599900,
      upiRef: "UPI12345B",
      paymentTime: "2023-07-02T11:20:00+05:30",
    },
    {
      userEmail: "carol@example.com",
      courseSlug: "kubernetes-production-mastery",
      provider: "PHONEPE",
      paidAmountPaise: 449900,
      taxPaise: 0,
      netAmountPaise: 449900,
      upiRef: "UPI12345C",
      paymentTime: "2023-07-03T09:05:00+05:30",
    },
    {
      userEmail: "dave@example.com",
      courseSlug: "react-architecture-patterns",
      provider: "PHONEPE",
      paidAmountPaise: 349900,
      taxPaise: 0,
      netAmountPaise: 349900,
      upiRef: "UPI12345D",
      paymentTime: "2023-07-04T14:30:00+05:30",
    },
    {
      userEmail: "eve@example.com",
      courseSlug: "data-pipeline-engineering-kafka",
      provider: "PHONEPE",
      paidAmountPaise: 479900,
      taxPaise: 0,
      netAmountPaise: 479900,
      upiRef: "UPI12345E",
      paymentTime: "2023-07-05T16:45:00+05:30",
    },
    {
      userEmail: "frank@example.com",
      courseSlug: "real-time-analytics-flink-spark",
      provider: "PHONEPE",
      paidAmountPaise: 549900,
      taxPaise: 0,
      netAmountPaise: 549900,
      upiRef: "UPI12345F",
      paymentTime: "2023-07-06T12:10:00+05:30",
    },
    {
      userEmail: "grace@example.com",
      courseSlug: "ethical-hacking-penetration-testing",
      provider: "PHONEPE",
      paidAmountPaise: 429900,
      taxPaise: 0,
      netAmountPaise: 429900,
      upiRef: "UPI12345G",
      paymentTime: "2023-07-07T13:55:00+05:30",
    },
    {
      userEmail: "heidi@example.com",
      courseSlug: "zero-trust-network-architecture",
      provider: "PHONEPE",
      paidAmountPaise: 519900,
      taxPaise: 0,
      netAmountPaise: 519900,
      upiRef: "UPI12345H",
      paymentTime: "2023-07-08T15:20:00+05:30",
    },
  ];

  for (const p of purchases) {
    const user = await prisma.user.findUnique({ where: { email: p.userEmail } });
    const course = await prisma.course.findUnique({ where: { slug: p.courseSlug } });
    if (!user || !course) continue;
    const taxPaise = Math.round((p.paidAmountPaise * 18) / 118);
    const netAmountPaise = p.paidAmountPaise - taxPaise;
    const demoOrderId = `ORD-DEMO-${p.upiRef}`;
    const order = await prisma.order.upsert({
      where: { publicOrderId: demoOrderId },
      update: {},
      create: {
        userId: user.id,
        publicOrderId: demoOrderId,
        itemType: "COURSE",
        currency: "INR",
        grossAmountPaise: p.paidAmountPaise,
        taxAmountPaise: taxPaise,
        netAmountPaise,
        status: "COMPLETED",
        isDemo: true,
        items: {
          create: {
            course: { connect: { id: course.id } },
            title: course.title,
            pricePaise: p.paidAmountPaise,
          },
        },
        payments: {
          create: {
            provider: "DEMO_SANDBOX",
            providerOrderId: `demo_order_${demoOrderId}`,
            providerPaymentId: `demo_pay_${demoOrderId}`,
            paymentMethod: "UPI",
            maskedReference: `${p.userEmail.split("@")[0].slice(0, 3)}***@okaxis`,
            status: "SUCCESS",
            signatureVerified: true,
            capturedAt: new Date(),
          },
        },
      },
    });
    await prisma.enrolment.upsert({
      where: {
        userId_courseId: { userId: user.id, courseId: course.id },
      },
      update: {},
      create: {
        userId: user.id,
        courseId: course.id,
        enrolledAt: new Date(),
      },
    });
    console.log(`  ✓ Purchase (DEMO): ${p.userEmail} -> ${p.courseSlug} (${order.publicOrderId})`);
  }

  console.log("\n✅ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
