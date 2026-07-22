import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

export const metadata: Metadata = { title: "Siparişlerim" };

export default async function OrdersPage() {
  const session = await auth();
  const userId = parseInt(session!.user.id, 10);
  const orders = await db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: { select: { id: true } } },
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-foreground">Siparişlerim</h1>
      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          Henüz siparişiniz bulunmuyor.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/siparis/${o.orderNumber}`}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4 transition-colors last:border-0 hover:bg-surface"
            >
              <div>
                <p className="text-sm font-bold text-foreground">{o.orderNumber}</p>
                <p className="text-xs text-muted">
                  {o.createdAt.toLocaleDateString("tr-TR")} · {o.items.length} kalem
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-accent">{formatPrice(o.total)}</p>
                <p className="text-xs font-semibold text-muted">
                  {ORDER_STATUS_LABELS[o.status] ?? o.status}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
