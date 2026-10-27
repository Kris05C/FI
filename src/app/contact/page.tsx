import React from "react";
import { getSessionUser } from "@/lib/auth/session";
import { ContactForm } from "./contact-form";
import { Mail, Clock, ShieldCheck, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const user = await getSessionUser();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Contact & Learner Support
        </h1>
        <p className="text-slate-400 mt-2 text-base">
          Have an inquiry about curriculum schedules, billing verification, or custom enterprise team licensing? Contact us anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <ContactForm initialUser={user} />
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Direct Contacts</h3>
            
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Founder & CEO</div>
                  <a href="mailto:chaurasiyakrishn05@gmail.com" className="text-indigo-400 hover:underline">
                    chaurasiyakrishn05@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Support Response SLA</div>
                  <p className="text-slate-400">Within 24 business hours (Monday – Saturday)</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Financial Integrity Guarantee</div>
                  <p className="text-slate-400">Auditable refund lifecycle & masked reference receipts.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
