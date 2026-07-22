"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/product/ProductCard";
import { clientSearch, type ClientDoc } from "@/lib/search/client-search";

/** Demo sürüm arama sonuç sayfası — tamamen tarayıcıda çalışır */
export default function SearchResults() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const [results, setResults] = useState<ClientDoc[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false);
    if (query.length < 2) {
      setResults([]);
      setReady(true);
      return;
    }
    clientSearch(query, 48).then((r) => {
      if (alive) {
        setResults(r);
        setReady(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-1 text-lg font-extrabold text-foreground">Arama Sonuçları</h1>
      <p className="mb-6 text-sm text-muted">
        {!ready
          ? "Aranıyor..."
          : query
            ? `"${query}" için ${results.length} sonuç bulundu.`
            : "Aramak için en az 2 karakter yazın."}
      </p>

      {ready && results.length === 0 && query.length >= 2 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-semibold text-foreground">Sonuç bulunamadı.</p>
          <p className="mt-1 text-xs text-muted">
            DIN kodu (örn. &quot;DIN 933&quot;), ölçü (örn. &quot;M8x30&quot;) veya ürün
            adıyla aramayı deneyebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {results.map((r) => (
            <ProductCard
              key={r.id}
              product={{
                id: r.id,
                name: r.name,
                slug: r.slug,
                image: r.image,
                minPrice: r.minPrice,
                inStock: false,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
