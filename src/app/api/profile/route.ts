import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser, setSessionCookie } from "@/lib/auth/session";
import { generatePublicId } from "@/lib/ids";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { enforceSameOrigin } from "@/lib/security/request-guard";
import bcrypt from "bcryptjs";

export async function PATCH(req: NextRequest) {
  try {
    const originError = enforceSameOrigin(req);
    if (originError) return originError;

    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit(`profile:${session.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many profile update requests. Please wait a minute." },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
    const { action } = body;

    if (action === "UPDATE_PROFILE") {
      const name = String(body.name || "").trim();
      if (name.length < 2 || name.length > 80) {
        return NextResponse.json(
          { error: "Name must be between 2 and 80 characters" },
          { status: 400 }
        );
      }

      const updated = await prisma.user.update({
        where: { id: session.id },
        data: { name },
      });

      await setSessionCookie({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role as any,
      });

      return NextResponse.json({ success: true, name: updated.name });
    }

    if (action === "CHANGE_PASSWORD") {
      const { currentPassword, newPassword } = body;
      if (
        typeof newPassword !== "string" ||
        newPassword.length < 8 ||
        Buffer.byteLength(newPassword, "utf8") > 72
      ) {
        return NextResponse.json(
          { error: "New password must be between 8 and 72 bytes long" },
          { status: 400 }
        );
      }

      const dbUser = await prisma.user.findUnique({ where: { id: session.id } });
      if (!dbUser) {
        return NextResponse.json({ error: "Account not found" }, { status: 404 });
      }

      if (dbUser.passwordHash) {
        const valid = await bcrypt.compare(
          typeof currentPassword === "string" ? currentPassword : "",
          dbUser.passwordHash
        );
        if (!valid) {
          return NextResponse.json(
            { error: "Current password is incorrect" },
            { status: 400 }
          );
        }
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: session.id },
        data: { passwordHash },
      });

      await prisma.auditLog.create({
        data: {
          actorId: session.id,
          action: "PASSWORD_CHANGED",
          resource: "User",
          targetId: session.id,
          details: JSON.stringify({ event: "SELF_PASSWORD_UPDATE" }),
        },
      });

      return NextResponse.json({ success: true });
    }

    if (action === "REQUEST_DELETION") {
      const publicTicketId = generatePublicId("TICK");

      await prisma.supportTicket.create({
        data: {
          publicTicketId,
          userId: session.id,
          name: session.name,
          email: session.email,
          category: "GENERAL",
          priority: "HIGH",
          subject: "Account Data Export & Deletion Request",
          message: `Authenticated user ${session.name} (${session.email}) requested account data export / deletion review.`,
          status: "OPEN",
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: session.id,
          action: "ACCOUNT_DELETION_REQUEST",
          resource: "User",
          targetId: session.id,
          details: JSON.stringify({ publicTicketId }),
        },
      });

      return NextResponse.json({ success: true, publicTicketId });
    }

    return NextResponse.json({ error: "Unsupported profile action" }, { status: 400 });
  } catch (error) {
    console.error("[Profile PATCH]", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
