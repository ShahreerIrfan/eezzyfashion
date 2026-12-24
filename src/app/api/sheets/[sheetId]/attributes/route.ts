import { NextRequest, NextResponse } from "next/server";
import { AttributeType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSheetAccess } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const createAttributeSchema = z.object({
  label: z.string().trim().min(1).max(80),
  type: z.nativeEnum(AttributeType),
  isRequired: z.boolean().default(false),
  defaultValue: z.string().max(500).nullable().optional(),
  options: z.array(z.string().trim().min(1)).optional(),
  sortOrder: z.number().int().min(0).optional(),
  showInTable: z.boolean().default(false),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const attributes = await prisma.sheetAttribute.findMany({
    where: { sheetId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ attributes });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = createAttributeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const baseKey =
    parsed.data.label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "field";

  const existing = await prisma.sheetAttribute.findUnique({
    where: { sheetId_key: { sheetId, key: baseKey } },
  });
  const key = existing ? `${baseKey}_${Date.now().toString(36)}` : baseKey;

  const maxSort = await prisma.sheetAttribute.aggregate({
    where: { sheetId },
    _max: { sortOrder: true },
  });

  const attribute = await prisma.sheetAttribute.create({
    data: {
      sheetId,
      key,
      label: parsed.data.label,
      type: parsed.data.type,
      isRequired: parsed.data.isRequired,
      defaultValue: parsed.data.defaultValue ?? null,
      options: parsed.data.options ?? undefined,
      sortOrder: parsed.data.sortOrder ?? (maxSort._max.sortOrder ?? 0) + 1,
      showInTable: parsed.data.showInTable,
    },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    action: "ATTRIBUTE_CREATED",
    entityType: "SheetAttribute",
    entityId: attribute.id,
    details: { label: attribute.label, type: attribute.type },
  });

  return NextResponse.json({ attribute }, { status: 201 });
}
