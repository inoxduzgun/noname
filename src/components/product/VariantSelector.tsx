"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";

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
 * DEMO sürümü: boyut seçimi ve fiyat/stok/kod canlı gösterimi aynen çalışır;
 * sepete ekleme yerine tanıtım notu gösterilir.
 */
export default function VariantSelector({ variants }: { variants: VariantData[] }) {
  const [selected, setSelected] = useState<VariantData | null>(
    variants.length === 1 ? variants[0] : null
  );

  const hasPrice = selected?.price != null && selected.price > 0;
  const inStock = (selected?.displayStock ?? 0) > 0;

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
                onClick={() => setSelected(v)}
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
              <p className="font-bold text-muted">Stok bilgisi için sorunuz</p>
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
      </div>

      {/* Demo bilgi kutusu */}
      <div className="rounded-xl border border-accent/40 bg-accent/5 p-4 text-sm text-foreground">
        <p className="font-bold">🔍 Tanıtım Sürümü</p>
        <p className="mt-1 text-xs text-muted">
          Bu sayfa sitenin ön izlemesidir. Sepet, sipariş ve üyelik özellikleri tam
          sürümde aktif olacaktır.
        </p>
      </div>
    </div>
  );
}
