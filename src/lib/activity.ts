import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface LogActivityInput {
  userId?: string | null;
  sheetId?: string | null;
  orderId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: input.userId ?? null,
        sheetId: input.sheetId ?? null,
        orderId: input.orderId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        details: input.details ?? undefined,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write activity log:", err);
  }
}
