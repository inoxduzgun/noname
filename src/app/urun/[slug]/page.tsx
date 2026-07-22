import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getProduct, getSimilarProducts, displayStock } from "@/lib/catalog";

/** DEMO: tüm ürün sayfaları build sırasında statik üretilir */
export async function generateStaticParams() {
  const products = await db.product.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return products.map((p) => ({ slug: p.slug }));
}
import VariantSelector, {
  type VariantData,
} from "@/components/product/VariantSelector";
import ProductCard from "@/components/product/ProductCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return {
    title: product.metaTitle ?? product.name,
    description:
      product.metaDescription ??
      `${product.name} — ${product.material ?? "paslanmaz"} kalite, uygun fiyat, hızlı kargo.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const similar = await getSimilarProducts(product.categoryId, product.id);

  const variants: VariantData[] = product.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    sizeLabel: v.sizeLabel,
    price: v.price,
    displayStock: displayStock(v.stock),
    packQty: v.packQty,
    boxQty: v.boxQty,
    minOrderQty: v.minOrderQty,
  }));

  const prices = variants
    .map((v) => v.price)
    .filter((x): x is number => x != null && x > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.baseSku ?? undefined,
    image: product.images[0]?.url ?? undefined,
    category: product.category.name,
    ...(prices.length
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "TRY",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            availability: variants.some((v) => v.displayStock > 0)
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Anasayfa", item: "/" },
      ...(product.category.parent
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: product.category.parent.name,
              item: `/kategori/${product.category.parent.slug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: product.category.parent ? 3 : 2,
        name: product.category.name,
        item: `/kategori/${product.category.slug}`,
      },
    ],
  };

  const specs: { label: string; value: string }[] = [
    { label: "Ürün Kodu", value: product.baseSku ?? "—" },
    product.dinCode ? { label: "DIN Kodu", value: `DIN ${product.dinCode}` } : null,
    product.isoCode ? { label: "ISO Karşılığı", value: product.isoCode } : null,
    product.material ? { label: "Malzeme Kalitesi", value: product.material } : null,
    product.diameter ? { label: "Çap", value: product.diameter } : null,
    product.headType ? { label: "Baş Tipi", value: product.headType } : null,
    product.threadType ? { label: "Diş Tipi", value: product.threadType } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {/* Breadcrumb */}
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-accent">
          Anasayfa
        </Link>
        {product.category.parent && (
          <>
            <span>/</span>
            <Link
              href={`/kategori/${product.category.parent.slug}`}
              className="hover:text-accent"
            >
              {product.category.parent.name}
            </Link>
          </>
        )}
        <span>/</span>
        <Link href={`/kategori/${product.category.slug}`} className="hover:text-accent">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Sol: görsel */}
        <div className="relative flex aspect-square items-center justify-center rounded-2xl border border-border bg-surface">
          {product.images[0] ? (
            <Image
              src={product.images[0].url}
              alt={product.images[0].alt ?? product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
              className="object-contain p-8 dark:mix-blend-lighten"
            />
          ) : (
            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-steel">
              <path d="M8 3h8l2 3H6l2-3ZM7 6h10v3H7zM9 9h6v12l-3 1.5L9 21V9Z" />
              <path d="M9 12h6M9 15h6M9 18h6" />
            </svg>
          )}
        </div>

        {/* Sağ: bilgiler + varyant seçici */}
        <div>
          <h1 className="mb-1 text-xl font-extrabold text-foreground md:text-2xl">
            {product.name}
          </h1>
          <p className="mb-4 text-xs text-muted">
            Kategori:{" "}
            <Link
              href={`/kategori/${product.category.slug}`}
              className="font-semibold text-accent hover:underline"
            >
              {product.category.name}
            </Link>
          </p>

          <VariantSelector variants={variants} />

          <p className="mt-4 text-[11px] text-muted">
            Fiyatlar adet başınadır ve KDV hariçtir. Tüm ölçüler milimetre (mm)
            cinsinden verilmiştir.
          </p>
        </div>
      </div>

      {/* Ürün bilgisi */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-3 text-base font-bold text-foreground">Ürün Bilgisi</h2>
          {product.descriptionHtml ? (
            <div
              className="prose prose-sm max-w-none text-sm text-muted"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            />
          ) : (
            <p className="text-sm text-muted">
              {product.name} hakkında detaylı bilgi için bizimle iletişime geçebilirsiniz.
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="mb-3 text-base font-bold text-foreground">Teknik Özellikler</h2>
          <table className="w-full text-sm">
            <tbody>
              {specs.map((s) => (
                <tr key={s.label} className="border-b border-border last:border-0">
                  <td className="py-2 pr-4 text-muted">{s.label}</td>
                  <td className="py-2 font-semibold text-foreground">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Benzer ürünler */}
      {similar.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 border-b border-border pb-2 text-lg font-bold text-foreground">
            Benzer Ürünler
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {similar.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
