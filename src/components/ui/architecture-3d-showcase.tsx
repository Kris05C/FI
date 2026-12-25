"use client";

import React, { useState } from "react";
import { Tilt3DCard } from "@/components/ui/motion";
import { ShieldCheck, Cpu, Database, Lock, CheckCircle2, Terminal } from "lucide-react";

const PILLARS = [
  {
    id: "ledger",
    label: "Paise Ledger",
    icon: ShieldCheck,
    accent: "emerald",
    badge: "0 Floating-Point Drift",
    title: "Integer-Paise Financial Engine",
    summary:
      "Every price, 18% GST reserve, and refund settlement is computed in exact integer paise with idempotency keys and HMAC-SHA256 webhook verification.",
    code: `const taxPaise = Math.round((grossPaise * 18) / 118);
const netPaise = grossPaise - taxPaise;
// Exact reconciliation: netPaise + taxPaise === grossPaise`,
  },
  {
    id: "ai",
    label: "AI Gateway",
    icon: Cpu,
    accent: "indigo",
    badge: "Server-Gated Quotas",
    title: "Metered Autonomous AI Companion",
    summary:
      "Rate-limited, server-side AI routing across Gemini and OpenAI with atomic UsageRecord metering per subscription tier.",
    code: `if (currentUnitsUsed >= quotaLimit) {
  return { success: false, error: "Monthly AI quota exceeded" };
}
await prisma.usageRecord.create({ data: { userId, unitsConsumed: 1 } });`,
  },
  {
    id: "rbac",
    label: "Strict RBAC",
    icon: Lock,
    accent: "violet",
    badge: "HMAC-SHA256 Sessions",
    title: "Zero-Trust Role & Route Protection",
    summary:
      "Stateless WebCrypto HMAC-SHA256 session tokens with timing-safe signature verification and server-enforced LEARNER / CONTENT_MANAGER / ADMIN guards.",
    code: `const user = await getSessionUser();
if (!user || !canManageRefunds(user.role)) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}`,
  },
  {
    id: "db",
    label: "Cloud Schema",
    icon: Database,
    accent: "sky",
    badge: "Prisma + PostgreSQL",
    title: "Auditable Relational Lifecycle",
    summary:
      "Full transactional integrity linking Enrolments, LessonProgress, Orders, Payments, RefundRequests, and immutable AuditLogs.",
    code: `// Explicit refund lifecycle state machine
requested -> under_review -> approved -> processing -> refunded`,
  },
] as const;

export function Architecture3DShowcase() {
  const [activeId, setActiveId] = useState<string>(PILLARS[0].id);
  const active = PILLARS.find((p) => p.id === activeId) || PILLARS[0];
  const ActiveIcon = active.icon;

  return (
    <Tilt3DCard intensity={5} className="rounded-3xl">
      <div className="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 relative overflow-hidden border-scan">
        <div className="absolute inset-0 perspective-grid opacity-30 pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left selector stack */}
          <div className="lg:col-span-5 min-w-0 space-y-3">
            <div className="text-xs uppercase tracking-widest text-indigo-400 font-semibold font-display mb-2">
              Interactive Architecture Blueprint
            </div>
            <h3 className="text-xl sm:text-3xl font-bold font-display text-white tracking-tight mb-4">
              Built like real enterprise software.
            </h3>

            <div className="space-y-2.5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                const isSelected = pillar.id === active.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    className={`w-full text-left p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-2 ${
                      isSelected
                        ? "bg-indigo-600/20 border-indigo-500/50 text-white shadow-lg shadow-indigo-950/50 sm:translate-x-1"
                        : "bg-slate-950/50 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                          isSelected
                            ? "bg-indigo-500/20 border-indigo-400/40 text-indigo-300"
                            : "bg-slate-900 border-slate-800 text-slate-500"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold font-display">{pillar.label}</div>
                        <div className="text-[11px] text-slate-400">{pillar.badge}</div>
                      </div>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 3D Elevated Code & Telemetry Card */}
          <div className="lg:col-span-7 min-w-0">
            <div
              key={active.id}
              className="rounded-2xl bg-[#050811]/95 border border-slate-800 shadow-2xl overflow-hidden animate-scale-in"
            >
              {/* Terminal Top Bar */}
              <div className="px-3.5 sm:px-5 py-3 sm:py-3.5 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80 shrink-0" />
                  <span className="ml-1 sm:ml-2 text-[11px] font-mono text-slate-400 flex items-center gap-1.5 truncate">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    fi-core/{active.id}.ts
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
                  {active.badge}
                </span>
              </div>

              <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                <div className="flex items-start gap-3 sm:gap-3.5">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <ActiveIcon className="w-5 h-5 text-indigo-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-base sm:text-lg font-bold font-display text-white">{active.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-1">
                      {active.summary}
                    </p>
                  </div>
                </div>

                <pre className="p-3.5 sm:p-4 rounded-xl bg-slate-950 border border-slate-800/90 text-[11px] sm:text-xs font-mono text-indigo-200 overflow-x-auto leading-relaxed">
                  <code>{active.code}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tilt3DCard>
  );
}
