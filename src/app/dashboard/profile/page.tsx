import React from "react";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { ProfileClient } from "./profile-client";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const session = await getSessionUser();
  if (!session) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      name: true,
      email: true,
      role: true,
      emailVerifiedAt: true,
      createdAt: true,
      passwordHash: true,
    },
  });

  if (!dbUser) return null;

  return (
    <ProfileClient
      user={{
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        emailVerifiedAt: dbUser.emailVerifiedAt ? dbUser.emailVerifiedAt.toISOString() : null,
        createdAt: dbUser.createdAt.toISOString(),
        hasPassword: Boolean(dbUser.passwordHash),
      }}
    />
  );
}
