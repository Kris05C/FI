import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canAccessAdmin, canManageUsers } from "@/lib/permissions/rbac";
import { formatDate } from "@/lib/formatters";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/motion";
import { UserRoleActions } from "./user-role-actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getSessionUser();
  if (!session || !canAccessAdmin(session.role)) {
    redirect("/auth/signin");
  }
  if (!canManageUsers(session.role)) {
    redirect("/admin/courses");
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      googleId: true,
      createdAt: true,
      _count: {
        select: {
          enrolments: true,
          orders: true,
          subscriptions: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <ScrollReveal direction="cinema">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white tracking-tight">
            Users &amp; Role Access Control
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect registered learners and operators, and manage RBAC roles (`LEARNER`, `CONTENT_MANAGER`, `ADMIN`).
          </p>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={60} direction="cinema">
        <Card className="glass-panel">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] text-left text-xs text-slate-300">
                <thead className="bg-slate-950/90 uppercase text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Auth</th>
                    <th className="py-3 px-4">Activity</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-850/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={u.googleId ? "brand" : "neutral"}>
                          {u.googleId ? "Google" : "Password"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        {u._count.enrolments} courses • {u._count.orders} orders • {u._count.subscriptions} subs
                      </td>
                      <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <UserRoleActions
                          userId={u.id}
                          currentRole={u.role}
                          isSelf={u.id === session.id}
                        />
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
