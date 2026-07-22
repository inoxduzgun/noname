"use client";

import { useState, useTransition } from "react";
import { trackOrder } from "@/actions/forms";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

interface TrackResult {
  ok: boolean;
  message: string;
  order?: {
    orderNumber: string;
    status: string;
    trackingNumber: string | null;
    carrier: string | null;
    createdAt: string;
  };
}

export default function TrackingClient() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<TrackResult | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      setResult(await trackOrder(formData));
    });
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-2 text-xl font-extrabold text-foreground">Kargo Takibi</h1>
      <p className="mb-6 text-sm text-muted">
        Sipariş numaranız ve e-posta adresinizle siparişinizin durumunu sorgulayın.
      </p>
      <div className="rounded-2xl border border-border bg-card p-6">
        <form onSubmit={onSubmit} className="space-y-3">
          <input name="orderNumber" required placeholder="Sipariş No (örn. INK-2026-00001) *" className={inputCls} />
          <input name="email" type="email" required placeholder="E-posta *" className={inputCls} />
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-accent py-3 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {pending ? "Sorgulanıyor..." : "Sorgula"}
          </button>
        </form>

        {result && !result.ok && (
          <p className="mt-4 rounded-lg bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
            {result.message}
          </p>
        )}
        {result?.ok && result.order && (
          <div className="mt-4 rounded-lg border border-border bg-surface p-4 text-sm">
            <p className="font-bold text-foreground">{result.order.orderNumber}</p>
            <p className="mt-1 text-muted">
              Durum:{" "}
              <span className="font-semibold text-accent">
                {ORDER_STATUS_LABELS[result.order.status] ?? result.order.status}
              </span>
            </p>
            {result.order.trackingNumber ? (
              <p className="mt-1 text-muted">
                Kargo: {result.order.carrier ?? "—"} · Takip No:{" "}
                <span className="font-mono font-semibold text-foreground">
                  {result.order.trackingNumber}
                </span>
              </p>
            ) : (
              <p className="mt-1 text-muted">Henüz kargoya verilmedi.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
