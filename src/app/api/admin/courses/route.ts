import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      subtitle,
      description,
      category,
      level = "INTERMEDIATE",
      durationHours = 12,
      priceRupees,
      originalPriceRupees,
      thumbnailUrl,
      instructorName,
      instructorRole,
      published = true,
    } = body;

    if (!title?.trim() || !subtitle?.trim() || !description?.trim() || !category?.trim()) {
      return NextResponse.json(
        { error: "Title, subtitle, description, and category are required" },
        { status: 400 }
      );
    }

    const baseSlug = String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const existingSlug = await prisma.course.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const pricePaise = Math.max(0, Math.round(Number(priceRupees || 0) * 100));
    const originalPricePaise = Math.max(
      pricePaise,
      Math.round(Number(originalPriceRupees || priceRupees || 0) * 100)
    );

    const course = await prisma.course.create({
      data: {
        slug,
        title: String(title).trim(),
        subtitle: String(subtitle).trim(),
        description: String(description).trim(),
        category: String(category).trim(),
        level: ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"].includes(level)
          ? level
          : "INTERMEDIATE",
        durationHours: Math.max(1, Number(durationHours || 12)),
        pricePaise,
        originalPricePaise,
        thumbnailUrl:
          thumbnailUrl?.trim() ||
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        instructorName: instructorName?.trim() || user.name,
        instructorRole: instructorRole?.trim() || "Engineering Instructor, Fi",
        published: Boolean(published),
        refundWindowDays: 14,
        modules: {
          create: [
            {
              title: "Module 1: Core Foundations",
              orderIndex: 1,
              lessons: {
                create: [
                  {
                    title: "Course Overview & Architecture",
                    durationMinutes: 15,
                    previewable: true,
                    orderIndex: 1,
                    contentMarkdown: `# ${String(title).trim()}\nWelcome to this production engineering module.`,
                  },
                ],
              },
            },
          ],
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "COURSE_UPDATE",
        resource: "Course",
        targetId: course.id,
        details: JSON.stringify({ event: "COURSE_CREATE", slug: course.slug, pricePaise }),
      },
    });

    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (error) {
    console.error("[Admin Courses POST]", error);
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 });
  }
}

