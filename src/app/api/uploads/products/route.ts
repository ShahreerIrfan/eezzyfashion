import { NextRequest, NextResponse } from "next/server";
import { mkdir, readdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAdmin, requireAuth } from "@/lib/rbac";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "products");
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function GET() {
  const authRes = await requireAuth();
  if (authRes.error) return authRes.error;

  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const entries = await readdir(UPLOAD_DIR, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile() && /\.(png|jpe?g|webp|gif)$/i.test(e.name))
      .map((e) => ({
        filename: e.name,
        url: `/api/uploads/products/${encodeURIComponent(e.name)}`,
      }))
      .sort((a, b) => b.filename.localeCompare(a.filename));

    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ files: [] });
  }
}

export async function POST(req: NextRequest) {
  const authRes = await requireAdmin();
  if (authRes.error) return authRes.error;

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image file to upload" }, { status: 400 });
  }

  const ext = ALLOWED_MIME_TO_EXT[file.type.toLowerCase()];
  if (!ext) {
    return NextResponse.json(
      { error: "Only PNG, JPG, WEBP, or GIF images are allowed" },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image size must be 5 MB or smaller" },
      { status: 400 }
    );
  }

  const baseName = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "product";

  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const filename = `${baseName}-${uniqueSuffix}${ext}`;

  await mkdir(UPLOAD_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return NextResponse.json(
    {
      filename,
      url: `/api/uploads/products/${encodeURIComponent(filename)}`,
    },
    { status: 201 }
  );
}
