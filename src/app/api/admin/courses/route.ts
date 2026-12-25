import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";
import { canManageCourses } from "@/lib/permissions/rbac";
import { isSafeThumbnailUrl } from "@/lib/security/urls";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || !canManageCourses(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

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
    } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof subtitle !== "string" ||
      !subtitle.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return NextResponse.json(
        { error: "Title, subtitle, description, and category are required" },
        { status: 400 }
      );
    }

    const baseSlug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "course";
    const existingSlug = await prisma.course.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const rawPrice = Number(priceRupees ?? 0);
    const rawOriginal = Number(originalPriceRupees ?? priceRupees ?? 0);
    const rawDuration = Number(durationHours ?? 12);
    const pricePaise = Number.isFinite(rawPrice) ? Math.max(0, Math.round(rawPrice * 100)) : 0;
    const originalPricePaise = Number.isFinite(rawOriginal)
      ? Math.max(pricePaise, Math.round(rawOriginal * 100))
      : pricePaise;

    const safeLevel =
      typeof level === "string" && ["BEGINNER", "INTERMEDIATE", "ADVANCED", "PROFESSIONAL"].includes(level)
        ? level
        : "INTERMEDIATE";
    const safeDuration = Number.isFinite(rawDuration) ? Math.max(1, Math.round(rawDuration)) : 12;
    const safeThumb =
      typeof thumbnailUrl === "string" && thumbnailUrl.trim()
        ? thumbnailUrl.trim()
        : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80";
    if (!isSafeThumbnailUrl(safeThumb)) {
      return NextResponse.json(
        { error: "thumbnailUrl must be a valid http(s) URL or root-relative path" },
        { status: 400 }
      );
    }
    const safeInstructorName =
      typeof instructorName === "string" && instructorName.trim()
        ? instructorName.trim()
        : user.name;
    const safeInstructorRole =
      typeof instructorRole === "string" && instructorRole.trim()
        ? instructorRole.trim()
        : "Engineering Instructor, Fi";

    const course = await prisma.course.create({
      data: {
        slug,
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        category: category.trim(),
        level: safeLevel,
        durationHours: safeDuration,
        pricePaise,
        originalPricePaise,
        thumbnailUrl: safeThumb,
        instructorName: safeInstructorName,
        instructorRole: safeInstructorRole,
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
                    contentMarkdown: `# ${title.trim()}\nWelcome to this production engineering module.`,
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

