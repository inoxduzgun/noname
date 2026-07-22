"use client";

import { useState, useTransition } from "react";
import { updateVariant } from "@/actions/admin";

interface Row {
  id: number;
  sku: string;
  sizeLabel: string;
  price: number | null;
  stock: number;
  packQty: number | null;
  boxQty: number | null;
  minOrderQty: number;
  isActive: boolean;
}

/** Satır içi fiyat/stok düzenlemeli varyant tablosu */
export default function VariantTable({ variants }: { variants: Row[] }) {
  const [pending, startTransition] = useTransition();
  const [savedId, setSavedId] = useState<number | null>(null);

  function saveRow(id: number, form: HTMLFormElement) {
    const fd = new FormData(form);
    const priceRaw = String(fd.get("price") ?? "").replace(",", ".").trim();
    const stockRaw = String(fd.get("stock") ?? "").trim();
    startTransition(async () => {
      const res = await updateVariant(id, {
        price: priceRaw === "" ? null : parseFloat(priceRaw),
        stock: stockRaw === "" ? 0 : parseInt(stockRaw, 10),
      });
      if (res.ok) {
        setSavedId(id);
        setTimeout(() => setSavedId(null), 1500);
      }
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs text-muted">
            <th className="p-3">Boyut</th>
            <th className="p-3">Stok Kodu</th>
            <th className="p-3">Fiyat (TL)</th>
            <th className="p-3">Stok</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => (
            <tr key={v.id} className="border-b border-border last:border-0">
              <td className="p-3 font-semibold text-foreground">{v.sizeLabel}</td>
              <td className="p-3 text-xs text-muted">{v.sku}</td>
              <td className="p-2" colSpan={3}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveRow(v.id, e.currentTarget);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    name="price"
                    defaultValue={v.price ?? ""}
                    placeholder="Fiyat yok"
                    className="w-28 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground placeholder:text-danger/70 focus:border-accent focus:outline-none"
                  />
                  <input
                    name="stock"
                    defaultValue={v.stock}
                    className="w-20 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-foreground focus:border-accent focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={pending}
                    className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-accent-hover disabled:opacity-50"
                  >
                    Kaydet
                  </button>
                  {savedId === v.id && (
                    <span className="text-xs font-semibold text-success">✓</span>
                  )}
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
