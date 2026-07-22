import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "../../../../site.config";

export const metadata: Metadata = { title: "Sipariş Alındı" };

export default async function OrderThanksPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 rounded-xl border border-success/30 bg-success/5 p-6 text-center">
        <svg className="mx-auto mb-3 text-success" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="m8 12.5 2.5 2.5L16 9.5" />
        </svg>
        <h1 className="text-xl font-extrabold text-foreground">Siparişiniz Alındı!</h1>
        <p className="mt-1 text-sm text-muted">
          Sipariş numaranız:{" "}
          <span className="font-bold text-foreground">{order.orderNumber}</span>
        </p>
        <p className="mt-1 text-xs text-muted">
          Sipariş detaylarınız {order.email} adresine iletilecektir.
        </p>
      </div>

      {/* Havale bilgileri */}
      <div className="mb-6 rounded-xl border border-border bg-card p-6">
        <h2 className="mb-3 text-base font-bold text-foreground">
          Ödeme Bilgileri (Havale / EFT)
        </h2>
        <p className="mb-4 text-sm text-muted">
          Siparişinizin hazırlanmaya başlaması için aşağıdaki hesaplardan birine{" "}
          <span className="font-bold text-foreground">{formatPrice(order.total)}</span>{" "}
          tutarında ödeme yapıp{" "}
          <Link href="/havale-bildirim" className="font-semibold text-accent underline">
            havale bildirim formunu
          </Link>{" "}
          doldurunuz. Açıklama kısmına sipariş numaranızı yazmayı unutmayın.
        </p>
        <div className="space-y-3">
          {siteConfig.bankAccounts.map((b) => (
            <div key={b.iban} className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-bold text-foreground">{b.bank}</p>
              <p className="text-xs text-muted">{b.holder}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-accent">{b.iban}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sipariş kalemleri */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-3 text-base font-bold text-foreground">Sipariş Detayı</h2>
        <ul className="space-y-2 border-b border-border pb-3">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-2 text-sm">
              <span className="text-muted">
                {i.productName} ({i.sizeLabel}) × {i.qty}
              </span>
              <span className="shrink-0 font-semibold text-foreground">
                {formatPrice(i.unitPrice * i.qty)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Ara Toplam</dt>
            <dd className="font-semibold text-foreground">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">KDV</dt>
            <dd className="font-semibold text-foreground">{formatPrice(order.vat)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Kargo</dt>
            <dd className="font-semibold text-foreground">
              {order.shippingFee === 0 ? "Ücretsiz" : formatPrice(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-base">
            <dt className="font-bold text-foreground">Toplam</dt>
            <dd className="font-extrabold text-accent">{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="inline-block rounded-lg border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground hover:border-accent hover:text-accent"
        >
          Alışverişe Devam Et
        </Link>
      </div>
    </div>
  );
}
