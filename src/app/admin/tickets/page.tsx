import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canManageTickets } from "@/lib/permissions/rbac";
import { formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import { AdminTicketActions } from "./ticket-actions";
import {
  LifeBuoy, Mail, Phone, MessageSquare, Clock, User,
  CheckCircle2, AlertCircle, Loader2, XCircle, Hash, MessageSquareText,
} from "lucide-react";

export const dynamic = "force-dynamic";

const statusMeta: Record<string, { label: string; variant: "success" | "warning" | "brand" | "neutral" | "danger"; icon: React.ElementType }> = {
  OPEN:        { label: "Open",        variant: "brand",   icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", variant: "warning", icon: Loader2 },
  RESOLVED:    { label: "Resolved",    variant: "success", icon: CheckCircle2 },
  CLOSED:      { label: "Closed",      variant: "neutral", icon: XCircle },
};

const priorityVariant: Record<string, "danger" | "warning" | "neutral"> = {
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "neutral",
};

const categoryLabels: Record<string, string> = {
  BILLING:        "Billing & Payments",
  REFUND:         "Refund Status",
  COURSE_CONTENT: "Course Curriculum",
  TECHNICAL:      "Platform & Technical",
  DIRECT_FOUNDER: "General inquiry",
  GENERAL:        "General question",
};

export default async function AdminTicketsPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canManageTickets(user.role)) {
    redirect("/admin/courses");
  }

  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: "desc" },
  });

  const counts = {
    OPEN: tickets.filter((t) => t.status === "OPEN").length,
    IN_PROGRESS: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    RESOLVED: tickets.filter((t) => t.status === "RESOLVED").length,
    CLOSED: tickets.filter((t) => t.status === "CLOSED").length,
  };

  return (
    <div className="space-y-8">
      <ScrollReveal direction="cinema">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <LifeBuoy className="w-5 h-5 text-indigo-400" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Support Helpdesk
            </h1>
          </div>
          <p className="text-sm text-slate-400 mt-1 sm:ml-12">
            Review incoming requests and update ticket status. Email notifications require valid SMTP configuration.
          </p>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const).map((s, idx) => {
          const meta = statusMeta[s];
          const Icon = meta.icon;
          return (
            <ScrollReveal key={s} delay={idx * 60}>
              <Tilt3DCard intensity={6} className="rounded-2xl">
                <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
                  <Icon className={`w-5 h-5 shrink-0 ${
                    s === "OPEN" ? "text-indigo-400" :
                    s === "IN_PROGRESS" ? "text-amber-400" :
                    s === "RESOLVED" ? "text-emerald-400" : "text-slate-500"
                  }`} />
                  <div>
                    <div className="text-2xl font-bold text-white font-display">{counts[s]}</div>
                    <div className="text-[11px] text-slate-400 uppercase tracking-wide font-semibold">{meta.label}</div>
                  </div>
                </div>
              </Tilt3DCard>
            </ScrollReveal>
          );
        })}
      </div>

      {tickets.length === 0 ? (
        <Card className="p-12 text-center space-y-3 glass-card">
          <LifeBuoy className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-slate-400 text-sm">No support tickets yet.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((t, idx) => {
            const meta = statusMeta[t.status] || statusMeta.OPEN;
            const StatusIcon = meta.icon;
            const categoryLabel = categoryLabels[t.category] || t.category;
            const phoneDigits = t.phone ? t.phone.replace(/\D/g, "") : "";
            const waNumber =
              phoneDigits.length === 10
                ? `91${phoneDigits}`
                : phoneDigits;
            const whatsappUrl = waNumber
              ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
                  `Hello ${t.name}, this is the Fi team regarding your support ticket ${t.publicTicketId} — "${t.subject}".`
                )}`
              : null;

            return (
              <ScrollReveal key={t.id} delay={idx * 40} direction="cinema">
                <Card className="p-5 sm:p-6 glass-card">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-lg inline-flex items-center gap-1">
                        <Hash className="w-3 h-3" />{t.publicTicketId}
                      </span>
                      <Badge variant="neutral" className="text-[10px]">
                        {categoryLabel}
                      </Badge>
                      <Badge variant={priorityVariant[t.priority] || "neutral"} className="text-[10px]">
                        {t.priority}
                      </Badge>
                      <Badge variant={meta.variant} className="text-[10px] inline-flex items-center gap-1">
                        <StatusIcon className="w-3 h-3" />
                        {meta.label}
                      </Badge>
                    </div>
                    <span className="text-xs text-slate-500 inline-flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {formatDateTime(t.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-3 font-display">{t.subject}</h3>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mb-4">
                    <span className="text-xs text-slate-400 inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <strong className="text-slate-200">{t.name}</strong>
                    </span>
                    <a href={`mailto:${t.email}`}
                      className="text-xs text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1.5 transition-colors">
                      <Mail className="w-3.5 h-3.5" />{t.email}
                    </a>
                    {t.phone && (
                      <a href={`tel:${t.phone}`}
                        className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1.5 transition-colors">
                        <Phone className="w-3.5 h-3.5" />{t.phone}
                      </a>
                    )}
                    {whatsappUrl && (
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-emerald-500 hover:text-emerald-400 inline-flex items-center gap-1 transition-colors">
                        <MessageSquare className="w-3.5 h-3.5" />WhatsApp
                      </a>
                    )}
                  </div>

                  <div className="mb-4 p-4 bg-slate-950/90 rounded-xl border border-slate-800 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {t.message}
                  </div>

                  {t.adminNote && (
                    <div className="mb-4 p-3.5 bg-indigo-950/30 border border-indigo-500/20 rounded-xl text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-indigo-300">
                        <MessageSquareText className="w-3.5 h-3.5" />
                        Latest Admin Note
                      </div>
                      <p className="text-slate-300 whitespace-pre-wrap">{t.adminNote}</p>
                    </div>
                  )}

                  <AdminTicketActions
                    ticketId={t.id}
                    currentStatus={t.status}
                    initialNote={t.adminNote || ""}
                  />
                </Card>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
