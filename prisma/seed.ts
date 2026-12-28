import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@eezzyfashion.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.SEED_ADMIN_NAME || "System Administrator";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: UserRole.ADMIN,
      isActive: true,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  console.log(`Seeded admin user: ${admin.email}`);

  const defaultSheets = [
    { name: "Sharee Orders", slug: "sharee-orders", description: "Sharee collection orders", sortOrder: 1 },
    { name: "Lungi Orders", slug: "lungi-orders", description: "Lungi collection orders", sortOrder: 2 },
    { name: "Wholesale Orders", slug: "wholesale-orders", description: "Bulk wholesale orders", sortOrder: 3 },
    { name: "Retail Orders", slug: "retail-orders", description: "Direct retail customer orders", sortOrder: 4 },
    { name: "EezzyFashion Orders", slug: "eezzyfashion-orders", description: "Main EezzyFashion store orders", sortOrder: 5 },
  ];

  for (const sheet of defaultSheets) {
    await prisma.sheet.upsert({
      where: { slug: sheet.slug },
      update: {},
      create: sheet,
    });
  }

  const categories = ["Sharee", "Lungi", "Panjabi", "Three Piece", "Accessories"];
  for (const catName of categories) {
    const slug = catName.toLowerCase().replace(/\s+/g, "-");
    await prisma.productCategory.upsert({
      where: { slug },
      update: {},
      create: { name: catName, slug },
    });
  }

  // Seed Sharee products from public/products/sharee
  const shareeCategory = await prisma.productCategory.findUnique({
    where: { slug: "sharee" },
    select: { id: true },
  });

  const shareeDir = path.join(process.cwd(), "public", "products", "sharee");
  if (fs.existsSync(shareeDir)) {
    const imageFiles = fs
      .readdirSync(shareeDir)
      .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
      .sort();

    for (const filename of imageFiles) {
      const sku = filename.replace(/\.[^.]+$/, "");
      const imageUrl = `/products/sharee/${filename}`;
      const productName = `Sharee ${sku}`;

      await prisma.product.upsert({
        where: { sku },
        update: {
          imageUrl,
        },
        create: {
          name: productName,
          sku,
          categoryId: shareeCategory?.id ?? null,
          defaultPrice: 0,
          brand: "EezzyFashion",
          size: "12 Haat",
          imageUrl,
          isActive: true,
        },
      });
    }

    console.log(`Seeded ${imageFiles.length} Sharee products.`);
  }

  console.log("Seeded default sheets and product categories.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
