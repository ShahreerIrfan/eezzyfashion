import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const source = await prisma.sheet.findFirst({
    where: { id: sheetId, deletedAt: null },
    include: { attributes: true },
  });

  if (!source) {
    return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
  }

  const maxSort = await prisma.sheet.aggregate({ _max: { sortOrder: true } });

  const duplicated = await prisma.sheet.create({
    data: {
      name: `${source.name} (Copy)`,
      slug: `${source.slug}-copy-${Date.now().toString(36)}`,
      description: source.description,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
      attributes: {
        create: source.attributes.map((attr) => ({
          key: attr.key,
          label: attr.label,
          type: attr.type,
          isRequired: attr.isRequired,
          defaultValue: attr.defaultValue,
          options: attr.options ?? undefined,
          sortOrder: attr.sortOrder,
          showInTable: attr.showInTable,
        })),
      },
    },
    include: { attributes: true },
  });

  await logActivity({
    userId: authRes.user.id,
    sheetId: duplicated.id,
    action: "SHEET_DUPLICATED",
    entityType: "Sheet",
    entityId: duplicated.id,
    details: { sourceSheetId: source.id, name: duplicated.name },
  });

  return NextResponse.json({ sheet: duplicated }, { status: 201 });
}
