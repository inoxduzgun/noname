import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Ürün Yönetimi" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sayfa?: string; filtre?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, parseInt(sp.sayfa ?? "1", 10) || 1);
  const filtre = sp.filtre ?? "";

  const where = {
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            { baseSku: { contains: q } },
            { slug: { contains: q } },
          ],
        }
      : {}),
    ...(filtre === "fiyatsiz"
      ? { variants: { some: { OR: [{ price: null }, { price: { lte: 0 } }] } } }
      : {}),
    ...(filtre === "pasif" ? { isActive: false } : {}),
  };

  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy: { id: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        variants: { select: { price: true } },
      },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">
          Ürünler <span className="text-muted">({total})</span>
        </h2>
        <form className="flex gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Ürün adı / stok kodu ara..."
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover">
            Ara
          </button>
        </form>
      </div>

      <div className="mb-3 flex gap-2 text-xs">
        {[
          { key: "", label: "Tümü" },
          { key: "fiyatsiz", label: "Fiyatı Eksik" },
          { key: "pasif", label: "Pasif" },
        ].map((f) => (
          <Link
            key={f.key}
            href={`/admin/urunler${f.key ? `?filtre=${f.key}` : ""}`}
            className={`rounded-full border px-3 py-1.5 font-semibold ${
              filtre === f.key
                ? "border-accent bg-accent text-white"
                : "border-border bg-card text-muted hover:border-accent"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface text-left text-xs text-muted">
              <th className="p-3">Ürün</th>
              <th className="p-3">Kategori</th>
              <th className="p-3">Varyant</th>
              <th className="p-3">Min. Fiyat</th>
              <th className="p-3">Durum</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const prices = p.variants
                .map((v) => v.price)
                .filter((x): x is number => x != null && x > 0);
              return (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-surface">
                  <td className="p-3">
                    <Link
                      href={`/admin/urunler/${p.id}`}
                      className="font-semibold text-foreground hover:text-accent"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-muted">{p.baseSku}</p>
                  </td>
                  <td className="p-3 text-xs text-muted">{p.category.name}</td>
                  <td className="p-3 text-xs text-muted">{p.variants.length}</td>
                  <td className="p-3 text-xs font-semibold">
                    {prices.length ? (
                      <span className="text-foreground">{formatPrice(Math.min(...prices))}</span>
                    ) : (
                      <span className="text-danger">Fiyat yok</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.isActive ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
                      }`}
                    >
                      {p.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 3)
            .map((n) => (
              <Link
                key={n}
                href={`/admin/urunler?sayfa=${n}${q ? `&q=${encodeURIComponent(q)}` : ""}${filtre ? `&filtre=${filtre}` : ""}`}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold ${
                  n === page
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-card text-muted hover:border-accent"
                }`}
              >
                {n}
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
