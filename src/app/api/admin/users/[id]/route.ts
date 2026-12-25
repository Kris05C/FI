import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageUsers, ROLES } from "@/lib/permissions/rbac";

const VALID_ROLES = new Set<string>([
  ROLES.LEARNER,
  ROLES.CONTENT_MANAGER,
  ROLES.ADMIN,
]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getSessionUser();
    if (!actor || !canManageUsers(actor.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const role = body && typeof body === "object" ? (body as Record<string, unknown>).role : undefined;
    if (typeof role !== "string" || !VALID_ROLES.has(role)) {
      return NextResponse.json({ error: "Invalid role value" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (target.id === actor.id && role !== ROLES.ADMIN) {
      return NextResponse.json(
        { error: "You cannot demote your own administrator account." },
        { status: 400 }
      );
    }

    if (target.role === ROLES.ADMIN && role !== ROLES.ADMIN) {
      const adminCount = await prisma.user.count({ where: { role: ROLES.ADMIN } });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "At least one ADMIN account must remain active." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, name: true, role: true },
    });

    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        action: "USER_ROLE_CHANGE",
        resource: "User",
        targetId: updated.id,
        details: JSON.stringify({
          previousRole: target.role,
          newRole: role,
          targetEmail: updated.email,
        }),
      },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    console.error("[Admin User PATCH]", error);
    return NextResponse.json({ error: "Failed to update user role" }, { status: 500 });
  }
}
