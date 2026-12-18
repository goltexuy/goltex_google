import { notFound, redirect } from "next/navigation";
import { getProductServer } from "@/lib/catalog/server-catalog";

export const dynamic = "force-dynamic";

export default async function LegacyProductSlugRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductServer(slug);
  if (!product) {
    notFound();
  }
  redirect(`/${product.category}/${product.slug}`);
}
