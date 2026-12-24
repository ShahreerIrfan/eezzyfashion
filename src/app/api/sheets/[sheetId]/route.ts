import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSheetAccess } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const updateSheetSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(300).nullable().optional(),
  isArchived: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  const sheet = await prisma.sheet.findFirst({
    where: { id: sheetId, deletedAt: null },
    include: {
      attributes: { orderBy: { sortOrder: "asc" } },
      members: {
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true, isActive: true },
          },
        },
      },
    },
  });

  if (!sheet) {
    return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
  }

  return NextResponse.json({ sheet });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = updateSheetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.sheet.findFirst({
    where: { id: sheetId, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
  }

  const sheet = await prisma.sheet.update({
    where: { id: sheetId },
    data: parsed.data,
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId: sheet.id,
    action: "SHEET_UPDATED",
    entityType: "Sheet",
    entityId: sheet.id,
    details: parsed.data,
  });

  return NextResponse.json({ sheet });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const existing = await prisma.sheet.findFirst({
    where: { id: sheetId, deletedAt: null },
  });
  if (!existing) {
    return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
  }

  await prisma.sheet.update({
    where: { id: sheetId },
    data: { deletedAt: new Date(), isArchived: true },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId,
    action: "SHEET_DELETED",
    entityType: "Sheet",
    entityId: sheetId,
    details: { name: existing.name },
  });

  return NextResponse.json({ success: true });
}
