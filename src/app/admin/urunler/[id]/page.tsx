import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ProductEditor from "@/components/admin/ProductEditor";
import VariantTable from "@/components/admin/VariantTable";

export const metadata: Metadata = { title: "Ürün Düzenle" };
export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id: parseInt(id, 10) || 0 },
    include: {
      category: { select: { name: true } },
      variants: { orderBy: [{ lengthMm: "asc" }, { sizeLabel: "asc" }] },
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">{product.name}</h2>
        <Link
          href={`/urun/${product.slug}`}
          className="text-xs font-semibold text-accent hover:underline"
        >
          Sitede görüntüle →
        </Link>
      </div>

      <ProductEditor
        product={{
          id: product.id,
          name: product.name,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          isNew: product.isNew,
          isPopular: product.isPopular,
          categoryName: product.category.name,
          baseSku: product.baseSku,
        }}
      />

      <VariantTable
        variants={product.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          sizeLabel: v.sizeLabel,
          price: v.price,
          stock: v.stock,
          packQty: v.packQty,
          boxQty: v.boxQty,
          minOrderQty: v.minOrderQty,
          isActive: v.isActive,
        }))}
      />
    </div>
  );
}
