import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { OrdersView } from "./orders-view";

export const dynamic = "force-dynamic";

export default async function DashboardOrdersPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: {
      items: true,
      payments: true,
      refundRequests: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return <OrdersView orders={orders} />;
}
