import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const createUserSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.nativeEnum(UserRole).default(UserRole.EDITOR),
  sheetIds: z.array(z.string()).optional(),
});

export async function GET() {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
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

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const body = await req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "A user with this email already exists" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      isActive: true,
      ...(parsed.data.sheetIds && parsed.data.sheetIds.length > 0
        ? {
            sheetMembers: {
              create: parsed.data.sheetIds.map((sheetId) => ({ sheetId })),
            },
          }
        : {}),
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

  await logActivity({
    userId: authRes.user.id,
    action: "USER_CREATED",
    entityType: "User",
    entityId: user.id,
    details: { email: user.email, role: user.role },
  });

  return NextResponse.json({ user }, { status: 201 });
}
