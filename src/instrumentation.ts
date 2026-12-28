export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { prisma } = await import("@/lib/prisma");
    const products = await prisma.product.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true },
    });

    for (const product of products) {
      const updatedName = product.name.replace(/-(20\d{2})$/, "-27$1");
      if (updatedName !== product.name) {
        await prisma.product.update({
          where: { id: product.id },
          data: { name: updatedName },
        });
      }
    }
  } catch (err) {
    console.error("Startup product name update skipped:", err);
  }
}
