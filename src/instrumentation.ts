const SHAREE_COLORS: Record<string, string> = {
  "HD-2013": "Teal & Blue",
  "HD-2014": "Orange",
  "HD-2015": "Magenta & Black",
  "HD-2016": "Orange",
  "HD-2017": "Red",
  "HD-2018": "Blue",
  "HD-2020": "Blue & Teal",
  "HD-2021": "Blue",
  "HD-2022": "Mustard Gold",
  "HD-2023": "Orange",
  "HD-2024": "Grey & Blue",
  "HD-2025": "Orange & Red",
  "HD-2027": "Magenta & Pink",
  "HD-2028": "Blue",
  "HD-2029": "Teal",
  "HD-2030": "Red & Orange",
  "HD-2035": "Magenta & Black",
  "HD-2036": "Purple & Magenta",
  "HD-2037": "Red",
  "HD-2039": "Red",
  "HD-2040": "Blue & Purple",
  "HD-2042": "Maroon & Orange",
  "HD-2043": "Red",
  "HD-2047": "Blue & Teal",
  "HD-2060": "Blue",
  "JT-D-2001": "Red & Maroon",
  "JT-D-2002": "Red",
  "JT-D-2003": "Blue & Off-White",
  "JT-D-2004": "Charcoal Grey",
};

function buildShareeDescription(name: string, color: string, pattern: string): string {
  return `<p><strong>${name}</strong> is a comfortable 12 Haat pure cotton saree crafted for Zakat distribution, charity, and wholesale bulk orders.</p><ul><li><strong>Color:</strong> ${color}</li><li><strong>Fabric:</strong> Breathable Pure Cotton</li><li><strong>Pattern:</strong> ${pattern}</li><li><strong>Length:</strong> 12 Haat (approx. 5.5 yards)</li></ul>`;
}

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { prisma } = await import("@/lib/prisma");
    const products = await prisma.product.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        sku: true,
        fabric: true,
        color: true,
        size: true,
        pattern: true,
        tags: true,
        description: true,
      },
    });

    for (const product of products) {
      const nextName = product.name.replace(/-(20\d{2})$/, "-27$1");
      const defaultColor = SHAREE_COLORS[product.sku] || "Traditional Multi-color";
      const defaultPattern = product.sku.startsWith("JT-D-")
        ? "Batik & Floral Print"
        : "Traditional Printed";

      const resolvedColor = product.color?.trim() || defaultColor;
      const resolvedPattern = product.pattern?.trim() || defaultPattern;

      const updates: Record<string, string> = {};
      if (nextName !== product.name) updates.name = nextName;
      if (!product.fabric?.trim()) updates.fabric = "Pure Cotton";
      if (!product.color?.trim()) updates.color = resolvedColor;
      if (!product.size?.trim()) updates.size = "12 Haat";
      if (!product.pattern?.trim()) updates.pattern = resolvedPattern;
      if (!product.tags?.trim()) {
        updates.tags = "zakat-collection, wholesale-sharee, cotton-sharee, bulk-order";
      }
      if (!product.description?.trim()) {
        updates.description = buildShareeDescription(
          nextName,
          resolvedColor,
          resolvedPattern
        );
      }

      if (Object.keys(updates).length > 0) {
        await prisma.product.update({
          where: { id: product.id },
          data: updates,
        });
      }
    }
  } catch (err) {
    console.error("Startup product field backfill skipped:", err);
  }
}
