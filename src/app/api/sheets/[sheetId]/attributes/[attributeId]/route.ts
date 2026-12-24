import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const updateAttributeSchema = z.object({
  label: z.string().trim().min(1).max(80).optional(),
  isRequired: z.boolean().optional(),
  defaultValue: z.string().max(500).nullable().optional(),
  options: z.array(z.string().trim().min(1)).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
  showInTable: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string; attributeId: string }> }
) {
  const { sheetId, attributeId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = updateAttributeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const attribute = await prisma.sheetAttribute.update({
    where: { id: attributeId, sheetId },
    data: {
      ...parsed.data,
      options: parsed.data.options === null ? undefined : parsed.data.options,
    },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    action: "ATTRIBUTE_UPDATED",
    entityType: "SheetAttribute",
    entityId: attribute.id,
    details: parsed.data,
  });

  return NextResponse.json({ attribute });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string; attributeId: string }> }
) {
  const { sheetId, attributeId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  await prisma.sheetAttribute.delete({
    where: { id: attributeId, sheetId },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    action: "ATTRIBUTE_DELETED",
    entityType: "SheetAttribute",
    entityId: attributeId,
  });

  return NextResponse.json({ success: true });
}
