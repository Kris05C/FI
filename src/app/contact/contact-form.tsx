"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2, AlertCircle, Mail, Send, Phone,
  MessageSquare, Sparkles, ChevronDown, ArrowRight,
} from "lucide-react";

const CATEGORIES = [
  { value: "COURSE_CONTENT", label: "Course Curriculum & Code" },
  { value: "BILLING",        label: "Payment, Invoices & Subscriptions" },
  { value: "REFUND",         label: "Refund Status / Eligibility" },
  { value: "TECHNICAL",      label: "Platform & Media Streaming" },
  { value: "DIRECT_FOUNDER", label: "Direct CEO & CFO Escalation" },
];

const PRIORITIES = [
  { value: "LOW",    label: "Low — General query" },
  { value: "MEDIUM", label: "Medium — Needs attention" },
  { value: "HIGH",   label: "High — Urgent issue" },
];

function InputField({
  label, required, children,
}: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wide font-display">
        {label} {required && <span className="text-indigo-400">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 " +
  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all";

export function ContactForm({
  initialUser,
}: {
  initialUser?: { name: string; email: string } | null;
}) {
  const [name,     setName]     = useState(initialUser?.name  || "");
  const [email,    setEmail]    = useState(initialUser?.email || "");
  const [phone,    setPhone]    = useState("");
  const [category, setCategory] = useState("COURSE_CONTENT");
  const [priority, setPriority] = useState("MEDIUM");
  const [subject,  setSubject]  = useState("");
  const [message,  setMessage]  = useState("");
  const [website,  setWebsite]  = useState(""); // anti-spam honeypot
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [emailDispatched, setEmailDispatched] = useState(false);

  const founderPhone    = process.env.NEXT_PUBLIC_FOUNDER_PHONE || "+91 7559315089";
  const founderPhoneRaw = process.env.NEXT_PUBLIC_FOUNDER_PHONE_RAW || "7559315089";
  const founderEmail    = process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "chaurasiyakrishn05@gmail.com";
  const cfoEmail        = "edeathshree27@gmail.com";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, category, priority, subject, message, website }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit ticket");
      setEmailDispatched(Boolean(data.emailDispatched));
      setTicketId(data.publicTicketId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const whatsappUrl = `https://wa.me/91${founderPhoneRaw}?text=${encodeURIComponent(
    `Hello Krishna Chaurasiya, I submitted a support ticket on Fi:\n\nTicket: ${ticketId || "New"}\nName: ${name}\nTopic: ${subject}\n\n${message}`
  )}`;

  const mailtoBothUrl = `mailto:${founderEmail}?cc=${encodeURIComponent(cfoEmail)}&subject=${encodeURIComponent(
    `[Fi Ticket ${ticketId || "Inquiry"}] ${subject}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nCategory: ${category}\nPriority: ${priority}\n\nMessage:\n${message}`
  )}`;

  if (ticketId) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 animate-scale-in">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <h3 className="text-xl font-bold font-display text-white">
            Ticket Submitted!
          </h3>
          <p className="text-sm text-slate-400 mt-1.5">
            Your reference ID is{" "}
            <span className="font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg">
              {ticketId}
            </span>
          </p>
          <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
            {emailDispatched ? (
              <>
                Ticket saved and email alerts dispatched to <strong className="text-slate-200">CEO</strong> ({founderEmail}) and{" "}
                <strong className="text-slate-200">CFO</strong> ({cfoEmail}). Expect a response within 24 business hours.
              </>
            ) : (
              <>
                Your ticket is saved in our Support Desk &amp; Admin Helpdesk (<strong className="text-slate-200">{ticketId}</strong>). Automated SMTP email is not configured in this environment, so use the direct options below if you also want to message immediately.
              </>
            )}
          </p>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-left space-y-3">
          <p className="text-xs font-semibold text-slate-300 font-display">
            Need faster assistance? Connect directly:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              WhatsApp CEO
            </a>
            <a
              href={`tel:+91${founderPhoneRaw}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              Call Now
            </a>
            <a
              href={mailtoBothUrl}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Email CEO &amp; CFO
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {initialUser && (
            <Link href="/dashboard/support">
              <Button size="sm">
                Track in Support Desk
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setTicketId(null);
              setSubject("");
              setMessage("");
              setPhone("");
              setPriority("MEDIUM");
            }}
          >
            Submit Another Ticket
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-900/40 to-slate-900 px-6 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-display">
            Support Desk
          </span>
        </div>
        <h2 className="text-lg font-bold font-display text-white">Submit a Support Ticket</h2>
        <p className="text-sm text-slate-400 mt-0.5">
          Routed directly to <strong className="text-slate-200">CEO</strong> &amp;{" "}
          <strong className="text-slate-200">CFO</strong> upon submission.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Anti-spam honeypot field (hidden from real users) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 flex items-center gap-2 animate-slide-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField label="Your Name" required>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className={inputCls}
            />
          </InputField>
          <InputField label="Email Address" required>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className={inputCls}
            />
          </InputField>
          <InputField label="Phone / WhatsApp">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 XXXXXXXXXX"
              className={inputCls}
            />
          </InputField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <InputField label="Category" required>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`${inputCls} appearance-none pr-8`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            </div>
          </InputField>
          <InputField label="Priority">
            <div className="relative">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`${inputCls} appearance-none pr-8`}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            </div>
          </InputField>
          <InputField label="Subject" required>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
              className={inputCls}
            />
          </InputField>
        </div>

        <InputField label="Detailed Message" required>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your issue with any helpful context — order ID, error message, steps to reproduce, or anything else that helps us assist you faster..."
            className={`${inputCls} resize-none`}
          />
          <p className="text-[11px] text-slate-500 mt-1">{message.length} characters</p>
        </InputField>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <Button type="submit" loading={loading} className="w-full sm:w-auto btn-shimmer btn-primary-glow">
            <Send className="w-3.5 h-3.5 mr-1.5" />
            Submit Ticket
          </Button>
          <span className="text-[11px] text-slate-400">
            Emergency:{" "}
            <a href={`tel:+91${founderPhoneRaw}`} className="text-emerald-400 font-semibold hover:underline">
              {founderPhone}
            </a>
          </span>
        </div>
      </form>
    </div>
  );
}
