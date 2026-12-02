import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { BRAND_CONFIG } from "@/config/brand";
import { SupportDeskClient } from "./support-desk-client";

export const dynamic = "force-dynamic";

export default async function DashboardSupportPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const tickets = await prisma.supportTicket.findMany({
    where: {
      OR: [{ userId: user.id }, { email: user.email.toLowerCase() }],
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <SupportDeskClient
      user={{ name: user.name, email: user.email }}
      initialTickets={tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
        resolvedAt: t.resolvedAt ? t.resolvedAt.toISOString() : null,
      }))}
      ceoEmail={BRAND_CONFIG.founderEmail}
      cfoEmail={BRAND_CONFIG.cfoEmail}
    />
  );
}

