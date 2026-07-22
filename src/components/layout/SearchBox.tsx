"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/format";

interface LiveResult {
  name: string;
  slug: string;
  sku: string;
  category: string;
  image: string | null;
  minPrice: number | null;
  inStock: boolean;
}

/**
 * Akıllı arama kutusu: 200ms debounce ile canlı sonuç dropdown'ı gösterir,
 * Enter ile /arama sayfasına gider.
 */
export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<LiveResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Dışarı tıklanınca kapat
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Debounce'lu canlı arama (tüm state güncellemeleri zaman uyumsuz callback'te)
  useEffect(() => {
    const query = q.trim();
    const t = setTimeout(async () => {
      if (query.length < 2) {
        setResults([]);
        setOpen(false);
        setLoading(false);
        return;
      }
      setLoading(true);
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: ac.signal,
        });
        const data = (await res.json()) as { results: LiveResult[] };
        setResults(data.results);
        setOpen(true);
      } catch {
        /* iptal edildi */
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (query) {
      setOpen(false);
      router.push(`/arama?q=${encodeURIComponent(query)}`);
    }
  }

  return (
    <div ref={boxRef} className="relative mx-auto w-full max-w-2xl">
      <form onSubmit={submit}>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="DIN kodu, ürün adı, ölçü veya halk arasındaki adını yazın..."
          className="w-full rounded-xl border border-border bg-surface py-2.5 pl-4 pr-12 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <button
          type="submit"
          aria-label="Ara"
          className="absolute right-1 top-1/2 flex h-8 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover"
        >
          {loading ? (
            <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M21 12a9 9 0 1 1-6.2-8.56" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          )}
        </button>
      </form>

      {/* Canlı sonuç dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
          {results.length === 0 ? (
            <p className="p-4 text-center text-xs text-muted">Sonuç bulunamadı.</p>
          ) : (
            <ul className="thin-scroll max-h-96 overflow-y-auto">
              {results.map((r) => (
                <li key={r.slug} className="border-b border-border last:border-0">
                  <Link
                    href={`/urun/${r.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-2.5 transition-colors hover:bg-surface"
                  >
                    <div className="relative h-11 w-11 shrink-0 rounded-lg bg-surface">
                      {r.image ? (
                        <Image
                          src={r.image}
                          alt={r.name}
                          fill
                          sizes="44px"
                          className="object-contain p-1 dark:mix-blend-lighten"
                        />
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-full w-full p-2 text-steel">
                          <path d="M8 3h8l2 3H6l2-3ZM7 6h10v3H7zM9 9h6v12l-3 1.5L9 21V9Z" />
                        </svg>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground">{r.name}</p>
                      <p className="truncate text-[10px] text-muted">{r.category}</p>
                    </div>
                    <p className={`shrink-0 text-xs font-bold ${r.minPrice != null ? "text-accent" : "text-muted"}`}>
                      {r.minPrice != null ? formatPrice(r.minPrice) : "Fiyat Sorunuz"}
                    </p>
                  </Link>
                </li>
              ))}
              <li className="bg-surface">
                <button
                  type="button"
                  onClick={submit}
                  className="w-full p-2.5 text-center text-xs font-semibold text-accent hover:underline"
                >
                  Tüm sonuçları gör →
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
