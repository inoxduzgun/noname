import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategoryPageData, getCategoryTree } from "@/lib/catalog";
import ProductCard from "@/components/product/ProductCard";
import { db } from "@/lib/db";

/** DEMO: tüm kategori sayfaları build sırasında statik üretilir */
export async function generateStaticParams() {
  const cats = await db.category.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return cats.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.category.findUnique({ where: { slug } });
  if (!cat) return {};
  return {
    title: cat.metaTitle ?? cat.name,
    description:
      cat.metaDescription ??
      `${cat.name} ürünleri — A2/A4 kalite paslanmaz, uygun fiyat ve hızlı kargo.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Demo: sıralama/filtre statik sürümde yok; tüm ürünler tek listede
  const data = await getCategoryPageData({
    slug,
    page: 1,
    sort: "onerilen",
    onlyInStock: false,
    pageSize: 1000,
  });
  if (!data) notFound();
  const { category, cards, total } = data;

  const tree = await getCategoryTree();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-accent">
          Anasayfa
        </Link>
        {category.parent && (
          <>
            <span>/</span>
            <Link href={`/kategori/${category.parent.slug}`} className="hover:text-accent">
              {category.parent.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-semibold text-foreground">{category.name}</span>
      </nav>

      <div className="flex gap-6">
        {/* Sol sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          {category.children.length > 0 && (
            <div className="mb-6 rounded-xl border border-border bg-card p-4">
              <p className="mb-2 text-sm font-bold text-foreground">Ürün Grupları</p>
              <ul className="space-y-1">
                {category.children.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/kategori/${c.slug}`}
                      className="block rounded px-2 py-1.5 text-xs text-muted hover:bg-surface hover:text-accent"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-2 text-sm font-bold text-foreground">Tüm Kategoriler</p>
            <ul className="space-y-1">
              {tree.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/kategori/${c.slug}`}
                    className={`block rounded px-2 py-1.5 text-xs hover:bg-surface hover:text-accent ${
                      c.slug === category.slug || c.slug === category.parent?.slug
                        ? "font-bold text-accent"
                        : "text-muted"
                    }`}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* İçerik */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-extrabold text-foreground">{category.name}</h1>
            <p className="text-xs text-muted">Toplam {total} ürün</p>
          </div>

          {cards.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
              Bu kategoride ürün bulunamadı.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {cards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
