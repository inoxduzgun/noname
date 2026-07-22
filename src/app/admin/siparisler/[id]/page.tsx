import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import OrderStatusEditor from "@/components/admin/OrderStatusEditor";

export const metadata: Metadata = { title: "Sipariş Detayı" };
export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id: parseInt(id, 10) || 0 },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <div className="space-y-5">
      <h2 className="text-base font-bold text-foreground">
        Sipariş {order.orderNumber}
      </h2>

      <OrderStatusEditor
        order={{
          id: order.id,
          status: order.status,
          trackingNumber: order.trackingNumber,
          carrier: order.carrier,
        }}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 text-sm">
          <h3 className="mb-3 font-bold text-foreground">Müşteri</h3>
          <p className="font-semibold text-foreground">{order.fullName}</p>
          <p className="text-muted">{order.email}</p>
          <p className="text-muted">{order.phone}</p>
          <p className="mt-2 text-muted">
            {order.shippingAddress}
            <br />
            {order.district ? `${order.district} / ` : ""}
            {order.city}
          </p>
          {order.note && (
            <p className="mt-2 rounded-lg bg-surface p-2.5 text-xs text-muted">
              Not: {order.note}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-5 text-sm">
          <h3 className="mb-3 font-bold text-foreground">Kalemler</h3>
          <ul className="space-y-2 border-b border-border pb-3">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2 text-xs">
                <span className="text-muted">
                  {i.productName} ({i.sizeLabel}) × {i.qty}
                  <br />
                  <span className="text-[10px]">{i.sku}</span>
                </span>
                <span className="shrink-0 font-semibold text-foreground">
                  {formatPrice(i.unitPrice * i.qty)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted">Ara Toplam</dt>
              <dd className="font-semibold">{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">KDV</dt>
              <dd className="font-semibold">{formatPrice(order.vat)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Kargo</dt>
              <dd className="font-semibold">{formatPrice(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 text-sm">
              <dt className="font-bold text-foreground">Toplam</dt>
              <dd className="font-extrabold text-accent">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
