import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canViewAuditLogs } from "@/lib/permissions/rbac";
import { formatDateTime } from "@/lib/formatters";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/motion";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const user = await getSessionUser();
  if (!user || !canAccessAdmin(user.role)) {
    redirect("/auth/signin");
  }
  if (!canViewAuditLogs(user.role)) {
    redirect("/admin/courses");
  }

  const logs = await prisma.auditLog.findMany({
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Tamper-Resistant Audit Trail
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cryptographic and role-traceable audit entries for governance, role alterations, and refund determinations.
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={70} direction="cinema">
        <Card className="glass-panel">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs text-slate-300">
                <thead className="bg-slate-950/90 uppercase text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Resource</th>
                    <th className="py-3 px-4">Details / Metadata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-850/60 transition-colors">
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        {formatDateTime(log.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="brand">{log.action}</Badge>
                      </td>
                      <td className="py-3 px-4 font-sans text-slate-300">
                        {log.actor ? `${log.actor.name} (${log.actor.email})` : "System Service"}
                      </td>
                      <td className="py-3 px-4 text-slate-400 font-sans">
                        {log.resource}
                      </td>
                      <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
