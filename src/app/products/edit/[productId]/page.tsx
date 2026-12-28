import { redirect } from "next/navigation";

export default async function EditProductParamPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  redirect(`/products/edit?id=${encodeURIComponent(productId)}`);
}
