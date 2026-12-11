"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDateTime } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ScrollReveal, Tilt3DCard } from "@/components/ui/motion";
import {
  LifeBuoy,
  Plus,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  XCircle,
  Mail,
  Hash,
  MessageSquareText,
} from "lucide-react";

interface TicketItem {
  id: string;
  publicTicketId: string;
  name: string;
  email: string;
  phone: string | null;
  category: string;
  priority: string;
  subject: string;
  message: string;
  status: string;
  adminNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const STATUS_META: Record<
  string,
  { label: string; variant: "brand" | "warning" | "success" | "neutral"; icon: React.ElementType }
> = {
  OPEN: { label: "Open", variant: "brand", icon: AlertCircle },
  IN_PROGRESS: { label: "In Progress", variant: "warning", icon: Loader2 },
  RESOLVED: { label: "Resolved", variant: "success", icon: CheckCircle2 },
  CLOSED: { label: "Closed", variant: "neutral", icon: XCircle },
};

const PRIORITY_VARIANT: Record<string, "danger" | "warning" | "neutral"> = {
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "neutral",
};

export function SupportDeskClient({
  user,
  initialTickets,
  ceoEmail,
  cfoEmail,
}: {
  user: { name: string; email: string };
  initialTickets: TicketItem[];
  ceoEmail: string;
  cfoEmail: string;
}) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketItem[]>(initialTickets);
  const [modalOpen, setModalOpen] = useState(false);

  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("COURSE_CONTENT");
  const [priority, setPriority] = useState("MEDIUM");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError("Subject and message are required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
          phone,
          category,
          priority,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit ticket");

      if (data.ticket) {
        setTickets((prev) => [data.ticket, ...prev]);
      }
      setSubject("");
      setMessage("");
      setPhone("");
      setPriority("MEDIUM");
      setModalOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
              Learner Support Desk
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Submit queries or technical issues. Every ticket is dispatched directly to our CEO and CFO.
            </p>
          </div>

          <Button size="sm" onClick={() => setModalOpen(true)} className="btn-primary-glow btn-shimmer">
            <Plus className="w-4 h-4 mr-1.5" />
            New Query / Issue
          </Button>
        </div>
      </ScrollReveal>

      {/* Routing Banner */}
      <ScrollReveal delay={60}>
        <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-slate-300">
          <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            Active Executive Routing:{" "}
            <strong className="text-white">CEO</strong> ({ceoEmail}) &amp;{" "}
            <strong className="text-white">CFO</strong> ({cfoEmail})
          </span>
        </div>
        <Badge variant="success">24h SLA Active</Badge>
        </div>
      </ScrollReveal>

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <Card className="p-12 text-center space-y-4">
          <LifeBuoy className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold font-display text-white">No support tickets yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Have a question about billing, refunds, course content, or technical setup? Open a ticket and reach our CEO and CFO directly.
          </p>
          <div className="pt-2">
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Submit Your First Ticket
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((t, idx) => {
            const meta = STATUS_META[t.status] || STATUS_META.OPEN;
            const StatusIcon = meta.icon;

            return (
              <ScrollReveal key={t.id} delay={idx * 50} direction="cinema">
                <Tilt3DCard intensity={3} className="rounded-2xl">
                  <Card className="p-5 sm:p-6 space-y-4 glass-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-lg inline-flex items-center gap-1">
                      <Hash className="w-3 h-3" />
                      {t.publicTicketId}
                    </span>
                    <Badge variant="neutral" className="text-[10px]">
                      {t.category.replace("_", " ")}
                    </Badge>
                    <Badge variant={PRIORITY_VARIANT[t.priority] || "neutral"} className="text-[10px]">
                      {t.priority}
                    </Badge>
                    <Badge variant={meta.variant} className="text-[10px] inline-flex items-center gap-1">
                      <StatusIcon className="w-3 h-3" />
                      {meta.label}
                    </Badge>
                  </div>

                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDateTime(t.createdAt)}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold font-display text-white">
                    {t.subject}
                  </h3>
                  <div className="mt-2 p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {t.message}
                  </div>
                </div>

                {t.adminNote && (
                  <div className="p-3.5 bg-indigo-950/30 border border-indigo-500/25 rounded-xl text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-indigo-300">
                      <MessageSquareText className="w-3.5 h-3.5" />
                      Response from Fi Desk
                    </div>
                    <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {t.adminNote}
                    </p>
                  </div>
                )}
                  </Card>
                </Tilt3DCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* New Ticket Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title="Submit Query or Issue"
        description={`Dispatched directly to CEO (${ceoEmail}) and CFO (${cfoEmail}).`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="COURSE_CONTENT">Course Curriculum &amp; Code</option>
                <option value="BILLING">Billing, Invoices &amp; Plans</option>
                <option value="REFUND">Refund Status / Eligibility</option>
                <option value="TECHNICAL">Platform &amp; Technical Issue</option>
                <option value="DIRECT_FOUNDER">Direct CEO / CFO Escalation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="LOW">Low — General query</option>
                <option value="MEDIUM">Medium — Needs attention</option>
                <option value="HIGH">High — Urgent issue</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Phone / WhatsApp (Optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 XXXXXXXXXX"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Subject *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your query or issue"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Message *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include order ID, steps to reproduce, or any helpful context..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Dispatch to CEO &amp; CFO
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

