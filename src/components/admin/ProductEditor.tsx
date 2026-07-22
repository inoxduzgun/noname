"use client";

import { useState, useTransition } from "react";
import { updateProduct } from "@/actions/admin";

export default function ProductEditor({
  product,
}: {
  product: {
    id: number;
    name: string;
    isActive: boolean;
    isFeatured: boolean;
    isNew: boolean;
    isPopular: boolean;
    categoryName: string;
    baseSku: string | null;
  };
}) {
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [state, setState] = useState({
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isPopular: product.isPopular,
  });

  function toggle(key: keyof typeof state) {
    const next = { ...state, [key]: !state[key] };
    setState(next);
    setMsg(null);
    startTransition(async () => {
      const res = await updateProduct(product.id, { [key]: next[key] });
      setMsg(res.message);
    });
  }

  const flags: { key: keyof typeof state; label: string }[] = [
    { key: "isActive", label: "Aktif" },
    { key: "isFeatured", label: "Vitrin" },
    { key: "isNew", label: "Yeni" },
    { key: "isPopular", label: "Popüler" },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-3 flex flex-wrap gap-4 text-xs text-muted">
        <span>
          Kategori: <strong className="text-foreground">{product.categoryName}</strong>
        </span>
        <span>
          Stok Kodu: <strong className="text-foreground">{product.baseSku ?? "—"}</strong>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {flags.map((f) => (
          <button
            key={f.key}
            type="button"
            disabled={pending}
            onClick={() => toggle(f.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              state[f.key]
                ? "border-accent bg-accent text-white"
                : "border-border bg-surface text-muted hover:border-accent"
            }`}
          >
            {f.label}
          </button>
        ))}
        {msg && <span className="text-xs font-semibold text-success">{msg}</span>}
      </div>
    </div>
  );
}
