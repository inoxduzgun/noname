import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getCategoryPageData,
  getCategoryTree,
  PAGE_SIZE,
  type SortKey,
} from "@/lib/catalog";
import ProductCard from "@/components/product/ProductCard";
import { db } from "@/lib/db";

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

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "onerilen", label: "Önerilen sıralama" },
  { key: "fiyat-artan", label: "En düşük fiyat" },
  { key: "fiyat-azalan", label: "En yüksek fiyat" },
  { key: "yeni", label: "Yeni eklenenler" },
];

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sayfa?: string; sirala?: string; stok?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.sayfa ?? "1", 10) || 1);
  const sort = (SORT_OPTIONS.find((s) => s.key === sp.sirala)?.key ??
    "onerilen") as SortKey;
  const onlyInStock = sp.stok === "1";

  const data = await getCategoryPageData({ slug, page, sort, onlyInStock });
  if (!data) notFound();
  const { category, cards, total } = data;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const tree = await getCategoryTree();

  const qs = (over: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = {
      sayfa: page > 1 ? String(page) : undefined,
      sirala: sort !== "onerilen" ? sort : undefined,
      stok: onlyInStock ? "1" : undefined,
      ...over,
    };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return s ? `?${s}` : "";
  };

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

          {/* Filtre / sıralama çubuğu */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Link
              href={qs({ stok: onlyInStock ? undefined : "1", sayfa: undefined })}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                onlyInStock
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-card text-muted hover:border-accent hover:text-accent"
              }`}
            >
              Stoktakiler
            </Link>
            <div className="ml-auto flex flex-wrap gap-1.5">
              {SORT_OPTIONS.map((s) => (
                <Link
                  key={s.key}
                  href={qs({ sirala: s.key === "onerilen" ? undefined : s.key, sayfa: undefined })}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    sort === s.key
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-card text-muted hover:border-accent hover:text-accent"
                  }`}
                >
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Grid */}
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

          {/* Sayfalama */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={qs({ sayfa: n > 1 ? String(n) : undefined })}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold ${
                    n === page
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-card text-muted hover:border-accent hover:text-accent"
                  }`}
                >
                  {n}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
