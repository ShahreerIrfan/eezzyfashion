import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSheetAccess } from "@/lib/rbac";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ sheetId: string }> }
) {
  const { sheetId } = await context.params;
  const authRes = await requireSheetAccess(sheetId);
  if (authRes.error) return authRes.error;

  if (authRes.user.role !== "ADMIN") {
    const adminCheck = await requireAdmin();
    if (adminCheck.error) return adminCheck.error;
  }

  const sp = req.nextUrl.searchParams;
  const format = sp.get("format") === "csv" ? "csv" : "xlsx";
  const status = sp.get("status") || "ALL";
  const search = sp.get("search")?.trim() || "";

  const where: Prisma.OrderWhereInput = {
    sheetId,
    deletedAt: null,
    isArchived: false,
    ...(status === "CONFIRMED" || status === "PENDING" ? { status } : {}),
    ...(search
      ? {
          OR: [
            { orderNumber: { contains: search, mode: "insensitive" } },
            { customerName: { contains: search, mode: "insensitive" } },
            { phoneNumber: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [sheet, orders] = await Promise.all([
    prisma.sheet.findUnique({ where: { id: sheetId }, select: { name: true, slug: true } }),
    prisma.order.findMany({
      where,
      orderBy: { orderDate: "desc" },
      include: {
        items: true,
        customValues: { include: { attribute: true } },
      },
    }),
  ]);

  const rows = orders.map((o) => {
    const base: Record<string, string | number> = {
      "Order ID": o.orderNumber,
      "Order Date": o.orderDate.toISOString().slice(0, 10),
      "Customer Name": o.customerName,
      "Contact Person": o.contactPerson || "",
      "Phone Number": o.phoneNumber,
      "Delivery Address": o.deliveryAddress,
      "Ordered Items": o.items.map((i) => `${i.productSku} x ${i.quantity}`).join(", "),
      Subtotal: Number(o.subtotal),
      Discount: Number(o.discount),
      "Delivery Charge": Number(o.deliveryCharge),
      "Advanced Payment": Number(o.advancedPayment),
      "Commission Person": o.commissionName || "",
      "Commission Amount": Number(o.commissionAmount),
      "Grand Total": Number(o.grandTotal),
      "Due Amount": Math.max(0, Number(o.grandTotal) - Number(o.advancedPayment)),
      Status: o.status,
      Notes: o.notes || "",
      Feedback: o.feedback || "",
    };
    for (const cv of o.customValues) {
      base[cv.attribute.label] =
        typeof cv.value === "string" || typeof cv.value === "number" || typeof cv.value === "boolean"
          ? String(cv.value)
          : JSON.stringify(cv.value);
    }
    return base;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheet?.name?.slice(0, 31) || "Orders");

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${sheet?.slug || "orders"}.csv"`,
      },
    });
  }

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${sheet?.slug || "orders"}.xlsx"`,
    },
  });
}
