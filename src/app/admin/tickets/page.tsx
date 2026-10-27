import React from "react";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/formatters";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LifeBuoy } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminTicketsPage() {
  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Support & Inquiry Helpdesk
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Customer support inquiries, refund escalation requests, and technical tickets.
        </p>
      </div>

      <div className="space-y-4">
        {tickets.map((t) => (
          <Card key={t.id} className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-indigo-400">
                    {t.publicTicketId}
                  </span>
                  <Badge variant="brand">{t.category}</Badge>
                  <Badge
                    variant={
                      t.status === "RESOLVED"
                        ? "success"
                        : t.status === "IN_PROGRESS"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {t.status}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-white mt-1">
                  {t.subject}
                </h3>
                <div className="text-xs text-slate-400">
                  From: {t.name} ({t.email}) • Submitted {formatDateTime(t.createdAt)}
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap font-sans">
              {t.message}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
