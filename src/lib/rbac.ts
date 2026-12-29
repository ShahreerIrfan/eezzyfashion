import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: "ADMIN" | "EDITOR" | "CUSTOMER";
}

export async function requireAuth(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
    },
  };
}

export async function requireAdmin(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const res = await requireAuth();
  if (res.error) return res;
  if (res.user.role !== "ADMIN") {
    return {
      error: NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 }
      ),
    };
  }
  return res;
}

export async function canAccessSheet(
  userId: string,
  role: "ADMIN" | "EDITOR" | "CUSTOMER",
  sheetId: string
): Promise<boolean> {
  if (role === "CUSTOMER") return false;
  const sheet = await prisma.sheet.findFirst({
    where: { id: sheetId, deletedAt: null },
    select: { id: true },
  });
  if (!sheet) return false;
  if (role === "ADMIN") return true;

  const membership = await prisma.sheetMember.findUnique({
    where: {
      sheetId_userId: { sheetId, userId },
    },
    select: { id: true },
  });
  return Boolean(membership);
}

export async function requireSheetAccess(
  sheetId: string
): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const res = await requireAuth();
  if (res.error) return res;

  const allowed = await canAccessSheet(res.user.id, res.user.role, sheetId);
  if (!allowed) {
    return {
      error: NextResponse.json(
        { error: "Forbidden: You do not have access to this sheet" },
        { status: 403 }
      ),
    };
  }
  return res;
}
