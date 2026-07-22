"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { NavCategory } from "@/lib/nav-data";

/** Görsel yoksa gösterilen şematik bağlantı elemanı ikonu */
function PartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className={className}>
      <path d="M8 3h8l2 3H6l2-3ZM7 6h10v3H7zM9 9h6v12l-3 1.5L9 21V9Z" />
      <path d="M9 12h6M9 15h6M9 18h6" />
    </svg>
  );
}

/**
 * Mega menü (DEMO): veri her sayfaya gömülmek yerine tek seferlik
 * menu.json'dan tarayıcıda yüklenir (statik çıktı boyutunu ~%80 küçültür).
 * Masaüstünde hover paneli, mobilde hamburger + akordeon.
 */
export default function MegaMenu({ categories: initial }: { categories?: NavCategory[] }) {
  const [categories, setCategories] = useState<NavCategory[]>(initial ?? []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/noname";
    fetch(`${base}/menu.json`)
      .then((r) => r.json())
      .then((data: NavCategory[]) => setCategories(data))
      .catch(() => {});
  }, []);

  return (
    <nav className="border-b border-border bg-header shadow-sm">
      <div className="mx-auto max-w-7xl px-4">
        {/* Mobil: hamburger */}
        <button
          type="button"
          className="flex items-center gap-2 py-2.5 text-sm font-semibold text-foreground lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          Tüm Kategoriler
        </button>

        {/* Masaüstü menü */}
        <ul className="hidden lg:flex">
          {categories.map((c) => (
            <li key={c.slug} className="group">
              <Link
                href={`/kategori/${c.slug}`}
                className="block whitespace-nowrap px-3 py-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-surface hover:text-accent"
              >
                {c.name}
              </Link>
              {c.children.length > 0 && (
                <div className="invisible absolute left-0 right-0 z-40 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  <div className="mx-auto max-w-7xl px-4">
                    <div className="thin-scroll max-h-[70vh] overflow-y-auto rounded-b-xl border border-t-0 border-border bg-card p-6 shadow-xl">
                      <div className="grid grid-cols-5 gap-3 lg:grid-cols-6 xl:grid-cols-7">
                        {c.children.map((ch) => (
                          <Link
                            key={ch.slug}
                            href={`/kategori/${ch.slug}`}
                            className="group/item flex flex-col items-center gap-2 rounded-lg border border-transparent p-2 text-center transition-colors hover:border-border hover:bg-surface"
                          >
                            <span className="relative block w-full overflow-hidden rounded-lg bg-surface aspect-square">
                              {ch.image ? (
                                <Image
                                  src={ch.image}
                                  alt={ch.name}
                                  fill
                                  sizes="160px"
                                  className="object-contain p-1.5 dark:mix-blend-lighten"
                                />
                              ) : (
                                <PartIcon className="absolute inset-0 m-auto h-1/2 w-1/2 text-steel" />
                              )}
                            </span>
                            <span className="line-clamp-2 text-xs font-medium leading-tight text-muted transition-colors group-hover/item:text-accent">
                              {ch.name}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Mobil panel */}
      {mobileOpen && (
        <div className="border-t border-border bg-card lg:hidden">
          <ul className="thin-scroll max-h-[70vh] overflow-y-auto px-4 py-2">
            {categories.map((c, i) => (
              <li key={c.slug} className="border-b border-border last:border-0">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/kategori/${c.slug}`}
                    className="flex-1 py-3 text-sm font-semibold text-foreground"
                    onClick={() => setMobileOpen(false)}
                  >
                    {c.name}
                  </Link>
                  {c.children.length > 0 && (
                    <button
                      type="button"
                      aria-label={`${c.name} alt kategorileri`}
                      className="p-3 text-muted"
                      onClick={() => setOpenIdx(openIdx === i ? null : i)}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className={`transition-transform ${openIdx === i ? "rotate-180" : ""}`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                  )}
                </div>
                {openIdx === i && (
                  <ul className="pb-2 pl-1">
                    {c.children.map((ch) => (
                      <li key={ch.slug}>
                        <Link
                          href={`/kategori/${ch.slug}`}
                          className="flex items-center gap-2.5 py-1.5 text-xs text-muted"
                          onClick={() => setMobileOpen(false)}
                        >
                          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface">
                            {ch.image ? (
                              <Image
                                src={ch.image}
                                alt={ch.name}
                                fill
                                sizes="48px"
                                className="object-contain p-0.5 dark:mix-blend-lighten"
                              />
                            ) : (
                              <PartIcon className="h-7 w-7 text-steel" />
                            )}
                          </span>
                          {ch.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
