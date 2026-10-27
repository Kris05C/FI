import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const { name, email, category, subject, message } = await req.json();

    if (!name || !email || !category || !subject || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const publicTicketId = `TICK-${new Date().getFullYear()}-${randomSuffix}`;

    const ticket = await prisma.supportTicket.create({
      data: {
        publicTicketId,
        userId: user ? user.id : null,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        category,
        subject: subject.trim(),
        message: message.trim(),
        status: "OPEN",
      },
    });

    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Support Ticket Created",
          message: `Ticket ${publicTicketId} ("${subject}") has been logged. Our team responds within 24 hours.`,
          type: "SYSTEM",
          linkUrl: "/contact",
        },
      });
    }

    return NextResponse.json({
      success: true,
      publicTicketId: ticket.publicTicketId,
    });
  } catch (error: any) {
    console.error("Contact ticket error:", error);
    return NextResponse.json(
      { error: "Failed to submit support ticket" },
      { status: 500 }
    );
  }
}
