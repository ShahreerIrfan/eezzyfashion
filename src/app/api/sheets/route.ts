import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const createSheetSchema = z.object({
  name: z.string().trim().min(1, "Sheet name is required").max(80),
  description: z.string().trim().max(300).optional(),
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(req: NextRequest) {
  const authRes = await requireAuth();
  if (authRes.error) return authRes.error;

  const includeArchived =
    req.nextUrl.searchParams.get("includeArchived") === "true" &&
    authRes.user.role === "ADMIN";

  const where =
    authRes.user.role === "ADMIN"
      ? {
          deletedAt: null,
          ...(includeArchived ? {} : { isArchived: false }),
        }
      : {
          deletedAt: null,
          isArchived: false,
          members: {
            some: { userId: authRes.user.id },
          },
        };

  const sheets = await prisma.sheet.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: {
        select: {
          orders: {
            where: {
              deletedAt: null,
              isArchived: false,
              ...(authRes.user.role !== "ADMIN" ? { createdById: authRes.user.id } : {}),
            },
          },
          members: true,
        },
      },
    },
  });

  return NextResponse.json({ sheets });
}

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = createSheetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.name) || "sheet";
  const existingCount = await prisma.sheet.count({
    where: { slug: { startsWith: baseSlug } },
  });
  const slug = existingCount > 0 ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const maxSort = await prisma.sheet.aggregate({
    _max: { sortOrder: true },
  });

  const sheet = await prisma.sheet.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId: sheet.id,
    action: "SHEET_CREATED",
    entityType: "Sheet",
    entityId: sheet.id,
    details: { name: sheet.name },
  });

  return NextResponse.json({ sheet }, { status: 201 });
}
