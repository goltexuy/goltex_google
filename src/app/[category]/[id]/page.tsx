import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductServer,
  listProductsServer,
  listQuestionsServer,
} from "@/lib/catalog/server-catalog";
import { ProductDetailClient } from "@/components/producto/ProductDetailClient";
import { CATEGORY_LABELS } from "@/types/store";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ category: string; id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductServer(id).catch(() => null);
  if (!product) {
    return { title: "Camiseta no encontrada" };
  }
  const catLabel = CATEGORY_LABELS[product.category] || "Catálogo";
  const image = product.images[0] || "/logos/circular_celeste_blanco.webp";
  return {
    title: `${product.title} · ${catLabel}`,
    description: product.description.slice(0, 155),
    openGraph: {
      title: `${product.title} | GOLTEX.uy`,
      description: product.description.slice(0, 155),
      images: [image],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = await getProductServer(id);

  if (!product) {
    notFound();
  }

  const [questions, allProducts] = await Promise.all([
    listQuestionsServer(product.id).catch(() => []),
    listProductsServer().catch(() => []),
  ]);

  const sameCat = allProducts.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const others = allProducts.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  const related = [...sameCat, ...others].slice(0, 4);

  return (
    <ProductDetailClient
      initialProduct={product}
      initialQuestions={questions}
      initialRelated={related}
    />
  );
}
