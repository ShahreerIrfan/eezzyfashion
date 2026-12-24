import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(6).optional(),
  sheetIds: z.array(z.string()).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  const { userId } = await context.params;
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { sheetIds, password, ...rest } = parsed.data;
  const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;

  const user = await prisma.$transaction(async (tx) => {
    if (sheetIds !== undefined) {
      await tx.sheetMember.deleteMany({ where: { userId } });
      if (sheetIds.length > 0) {
        await tx.sheetMember.createMany({
          data: sheetIds.map((sheetId) => ({ userId, sheetId })),
          skipDuplicates: true,
        });
      }
    }

    return tx.user.update({
      where: { id: userId },
      data: {
        ...rest,
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        sheetMembers: {
          include: {
            sheet: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
  });

  await logActivity({
    userId: authRes.user.id,
    action: "USER_UPDATED",
    entityType: "User",
    entityId: user.id,
    details: { ...rest, sheetIds },
  });

  return NextResponse.json({ user });
}
