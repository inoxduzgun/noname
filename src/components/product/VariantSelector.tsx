"use client";

import { useState, useTransition } from "react";
import { formatPrice } from "@/lib/format";
import { addToCart } from "@/actions/cart";

export interface VariantData {
  id: number;
  sku: string;
  sizeLabel: string;
  price: number | null;
  displayStock: number;
  packQty: number | null;
  boxQty: number | null;
  minOrderQty: number;
}

/**
 * Boyut seçici: seçim değiştikçe fiyat / stok / ürün kodu / paket bilgisi
 * canlı güncellenir. Sepete ekleme M4'te server action'a bağlanacak.
 */
export default function VariantSelector({ variants }: { variants: VariantData[] }) {
  const [selected, setSelected] = useState<VariantData | null>(
    variants.length === 1 ? variants[0] : null
  );
  const [qty, setQty] = useState(1);
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const hasPrice = selected?.price != null && selected.price > 0;
  const inStock = (selected?.displayStock ?? 0) > 0;

  function handleAddToCart() {
    if (!selected) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await addToCart(selected.id, qty);
      setFeedback(res);
    });
  }

  return (
    <div>
      {/* Boyut butonları */}
      {variants.length > 1 && (
        <div className="mb-4">
          <p className="mb-2 text-sm font-bold text-foreground">Boyut</p>
          <div className="thin-scroll flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelected(v);
                  setQty(v.minOrderQty);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selected?.id === v.id
                    ? "border-accent bg-accent text-white"
                    : "border-border bg-card text-foreground hover:border-accent hover:text-accent"
                }`}
              >
                {v.sizeLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Seçime bağlı canlı bilgiler */}
      <div className="mb-4 grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-border bg-surface p-4 text-sm">
        <div>
          <p className="text-xs text-muted">Fiyat (adet)</p>
          <p className={`text-lg font-extrabold ${hasPrice ? "text-accent" : "text-muted"}`}>
            {selected
              ? hasPrice
                ? formatPrice(selected.price)
                : "Fiyat Sorunuz"
              : "Boyut seçiniz"}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">Stok Durumu</p>
          {selected ? (
            inStock ? (
              <p className="font-bold text-success">
                Stokta ({selected.displayStock.toLocaleString("tr-TR")} adet)
              </p>
            ) : (
              <p className="font-bold text-danger">Stokta yok</p>
            )
          ) : (
            <p className="text-muted">—</p>
          )}
        </div>
        <div>
          <p className="text-xs text-muted">Ürün Kodu</p>
          <p className="font-semibold text-foreground">{selected?.sku ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs text-muted">Paket / Koli</p>
          <p className="font-semibold text-foreground">
            {selected
              ? `${selected.packQty ?? "—"} / ${selected.boxQty ?? "—"} adet`
              : "—"}
          </p>
        </div>
        {selected && selected.minOrderQty > 1 && (
          <div className="col-span-2">
            <p className="text-xs text-muted">
              Minimum sipariş: {selected.minOrderQty} adet
            </p>
          </div>
        )}
        {selected && inStock && (
          <div className="col-span-2 flex items-center gap-1.5 text-xs font-semibold text-success">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
            </svg>
            Aynı Gün Kargo
          </div>
        )}
      </div>

      {/* Adet + sepete ekle */}
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-lg border border-border bg-card">
          <button
            type="button"
            aria-label="Azalt"
            className="px-3 py-2 text-muted hover:text-accent disabled:opacity-40"
            disabled={!selected || qty <= (selected?.minOrderQty ?? 1)}
            onClick={() => setQty((q) => Math.max(selected?.minOrderQty ?? 1, q - 1))}
          >
            −
          </button>
          <input
            type="number"
            value={qty}
            min={selected?.minOrderQty ?? 1}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-16 border-x border-border bg-transparent py-2 text-center text-sm font-semibold text-foreground focus:outline-none"
          />
          <button
            type="button"
            aria-label="Arttır"
            className="px-3 py-2 text-muted hover:text-accent"
            disabled={!selected}
            onClick={() => setQty((q) => q + 1)}
          >
            +
          </button>
        </div>
        <button
          type="button"
          disabled={!selected || !hasPrice || !inStock || pending}
          onClick={handleAddToCart}
          title={
            !selected
              ? "Önce boyut seçiniz"
              : !hasPrice
                ? "Bu ürün için fiyat teklifi alınız"
                : !inStock
                  ? "Stokta yok"
                  : "Sepete ekle"
          }
          className="flex-1 rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Ekleniyor..." : "Sepete Ekle"}
        </button>
      </div>
      {feedback && (
        <p
          className={`mt-3 rounded-lg px-4 py-2.5 text-sm font-semibold ${
            feedback.ok
              ? "bg-success/10 text-success"
              : "bg-danger/10 text-danger"
          }`}
        >
          {feedback.ok ? `${feedback.message} ` : feedback.message}
          {feedback.ok && (
            <a href="/sepet" className="underline">
              Sepete git →
            </a>
          )}
        </p>
      )}
      {selected && !hasPrice && (
        <a
          href="/fiyat-teklifi"
          className="mt-3 block rounded-lg border border-accent px-6 py-2.5 text-center text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-white"
        >
          Toptan Fiyat Teklifi Al
        </a>
      )}
    </div>
  );
}
