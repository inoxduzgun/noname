import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "Sipariş Yönetimi" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string }>;
}) {
  const { durum } = await searchParams;
  const where = durum ? { status: durum } : {};
  const orders = await db.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: { select: { id: true } } },
  });

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-foreground">Siparişler</h2>
      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <Link
          href="/admin/siparisler"
          className={`rounded-full border px-3 py-1.5 font-semibold ${
            !durum ? "border-accent bg-accent text-white" : "border-border bg-card text-muted"
          }`}
        >
          Tümü
        </Link>
        {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/siparisler?durum=${key}`}
            className={`rounded-full border px-3 py-1.5 font-semibold ${
              durum === key
                ? "border-accent bg-accent text-white"
                : "border-border bg-card text-muted hover:border-accent"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          Sipariş bulunamadı.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/admin/siparisler/${o.id}`}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4 last:border-0 hover:bg-surface"
            >
              <div>
                <p className="text-sm font-bold text-foreground">{o.orderNumber}</p>
                <p className="text-xs text-muted">
                  {o.fullName} · {o.city} · {o.createdAt.toLocaleString("tr-TR")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-accent">{formatPrice(o.total)}</p>
                <p className="text-xs font-semibold text-muted">
                  {ORDER_STATUS_LABELS[o.status] ?? o.status} · {o.items.length} kalem
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
