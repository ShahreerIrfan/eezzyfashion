import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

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

  // Upgrade any existing /products/sharee/*.png image URLs to .webp
  const legacyShareeImages = await prisma.product.findMany({
    where: {
      imageUrl: { startsWith: "/products/sharee/", endsWith: ".png" },
    },
    select: { id: true, imageUrl: true },
  });

  for (const prod of legacyShareeImages) {
    if (!prod.imageUrl) continue;
    await prisma.product.update({
      where: { id: prod.id },
      data: { imageUrl: prod.imageUrl.replace(/\.png$/i, ".webp") },
    });
  }

  if (legacyShareeImages.length > 0) {
    console.log(`Updated ${legacyShareeImages.length} Sharee image URLs to .webp.`);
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
