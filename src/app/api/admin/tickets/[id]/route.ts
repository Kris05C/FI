import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageTickets } from "@/lib/permissions/rbac";
import { sendTicketStatusUpdateEmail } from "@/lib/email/mailer";

const VALID_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!canManageTickets(user.role)) {
      return NextResponse.json({ error: "Forbidden: Admin permission required" }, { status: 403 });
    }

    const { id } = await params;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    const { status, adminNote } = (
      body && typeof body === "object" ? body : {}
    ) as { status?: unknown; adminNote?: unknown };

    if (typeof status !== "string" || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Status must be one of: ${VALID_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.findUnique({ where: { id } });
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const cleanNote = typeof adminNote === "string" && adminNote.trim()
      ? adminNote.trim()
      : ticket.adminNote;

    const updated = await prisma.supportTicket.update({
      where: { id },
      data: {
        status,
        adminNote: cleanNote,
        resolvedAt:
          status === "RESOLVED" || status === "CLOSED" ? new Date() : null,
        updatedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "TICKET_UPDATE",
        resource: "SupportTicket",
        targetId: ticket.id,
        details: JSON.stringify({
          publicTicketId: ticket.publicTicketId,
          previousStatus: ticket.status,
          newStatus: status,
          adminNote: cleanNote || null,
        }),
      },
    });

    if (ticket.userId) {
      await prisma.notification.create({
        data: {
          userId: ticket.userId,
          title: `Ticket ${ticket.publicTicketId} → ${status.replace("_", " ")}`,
          message: cleanNote
            ? `Support Desk update: ${cleanNote}`
            : `Your ticket status was updated to ${status.replace("_", " ")}.`,
          type: "SYSTEM",
          linkUrl: "/dashboard/support",
        },
      });
    }

    // Notify customer via email (non-blocking)
    sendTicketStatusUpdateEmail({
      ticketId: ticket.publicTicketId,
      customerName: ticket.name,
      customerEmail: ticket.email,
      newStatus: status,
      adminNote: cleanNote || undefined,
    }).catch((err) =>
      console.error("[Ticket Update] Email notification failed:", err)
    );

    return NextResponse.json({ success: true, ticket: updated });
  } catch (error) {
    console.error("[Admin Ticket PATCH]", error);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
