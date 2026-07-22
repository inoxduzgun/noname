"use client";

import { useState, useTransition } from "react";
import { updateOrder } from "@/actions/admin";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export default function OrderStatusEditor({
  order,
}: {
  order: {
    id: number;
    status: string;
    trackingNumber: string | null;
    carrier: string | null;
  };
}) {
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setMsg(null);
    startTransition(async () => {
      const res = await updateOrder(order.id, {
        status: String(fd.get("status")),
        carrier: String(fd.get("carrier") ?? "").trim() || null,
        trackingNumber: String(fd.get("trackingNumber") ?? "").trim() || null,
      });
      setMsg(res.message);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4"
    >
      <label className="text-xs font-semibold text-muted">
        Durum
        <select
          name="status"
          defaultValue={order.status}
          className="mt-1 block rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        >
          {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs font-semibold text-muted">
        Kargo Firması
        <input
          name="carrier"
          defaultValue={order.carrier ?? ""}
          placeholder="örn. Yurtiçi"
          className="mt-1 block rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        />
      </label>
      <label className="text-xs font-semibold text-muted">
        Takip No
        <input
          name="trackingNumber"
          defaultValue={order.trackingNumber ?? ""}
          className="mt-1 block rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-50"
      >
        {pending ? "Kaydediliyor..." : "Kaydet"}
      </button>
      {msg && <span className="text-xs font-semibold text-success">{msg}</span>}
    </form>
  );
}
