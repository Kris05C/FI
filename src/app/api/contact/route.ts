import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { sendSupportTicketEmails } from "@/lib/email/mailer";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { generatePublicId } from "@/lib/ids";

const VALID_CATEGORIES = [
  "BILLING",
  "REFUND",
  "COURSE_CONTENT",
  "TECHNICAL",
  "GENERAL",
];
const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tickets = await prisma.supportTicket.findMany({
      where: {
        OR: [{ userId: user.id }, { email: user.email.toLowerCase() }],
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("Support ticket fetch error:", error);
    return NextResponse.json(
      { error: "Failed to load support tickets" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`contact:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many support requests. Please wait a minute before trying again." },
        { status: 429 }
      );
    }

    const user = await getSessionUser();
    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    const {
      name,
      email,
      phone,
      category,
      priority = "MEDIUM",
      subject,
      message,
      website, // Honeypot anti-spam field
    } = body as {
      name?: string;
      email?: string;
      phone?: string;
      category?: string;
      priority?: string;
      subject?: string;
      message?: string;
      website?: string;
    };

    // Silent anti-spam trap if automated bot fills hidden field
    if (website && String(website).trim().length > 0) {
      return NextResponse.json({
        success: true,
        publicTicketId: "TICK-FILTERED",
        emailDispatched: false,
      });
    }

    if (!name?.trim() || !email?.trim() || !category || !subject?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Name, email, category, subject, and message are required" },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    const safeCategory =
      typeof category === "string" && VALID_CATEGORIES.includes(category)
        ? category
        : "COURSE_CONTENT";
    const safePriority = VALID_PRIORITIES.includes(String(priority).toUpperCase())
      ? String(priority).toUpperCase()
      : "MEDIUM";

    const publicTicketId = generatePublicId("TICK");

    // 1. Persist support ticket to database
    const ticket = await prisma.supportTicket.create({
      data: {
        publicTicketId,
        userId: user ? user.id : null,
        name: String(name).trim(),
        email: cleanEmail,
        phone: phone ? String(phone).trim() : null,
        category: safeCategory,
        priority: safePriority,
        subject: String(subject).trim(),
        message: String(message).trim(),
        status: "OPEN",
      },
    });

    // 2. In-app notification for logged-in user
    if (user) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Support Ticket Created",
          message: `Ticket ${publicTicketId} ("${ticket.subject}") has been received. Track updates in your Support Desk.`,
          type: "SYSTEM",
          linkUrl: "/dashboard/support",
        },
      });
    }

    // 3. In-app notifications for Admin / Leadership accounts
    const adminUsers = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: { id: true },
    });
    if (adminUsers.length > 0) {
      await prisma.notification.createMany({
        data: adminUsers
          .filter((a) => !user || a.id !== user.id)
          .map((admin) => ({
            userId: admin.id,
            title: `New Support Desk Ticket (${safePriority})`,
            message: `${publicTicketId} from ${ticket.name}: "${ticket.subject}"`,
            type: "SYSTEM",
            linkUrl: "/admin/tickets",
          })),
      });
    }

    // 4. Dispatch support-desk and customer email notifications.
    let emailDispatched = false;
    try {
      const dispatch = await sendSupportTicketEmails({
        ticketId: ticket.publicTicketId,
        name: ticket.name,
        email: ticket.email,
        phone: ticket.phone || undefined,
        category: ticket.category,
        priority: ticket.priority,
        subject: ticket.subject,
        message: ticket.message,
      });
      emailDispatched = dispatch.executiveResult.success;
    } catch (emailErr) {
      console.error("[Contact API] Email notification non-blocking error:", emailErr);
    }

    return NextResponse.json({
      success: true,
      publicTicketId: ticket.publicTicketId,
      ticket,
      emailDispatched,
    });
  } catch (error) {
    console.error("Contact ticket error:", error);
    return NextResponse.json(
      { error: "Failed to submit support ticket" },
      { status: 500 }
    );
  }
}
