import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCartDetails } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "../../../site.config";
import CartLineControls from "@/components/cart/CartLineControls";

export const metadata: Metadata = { title: "Sepetim" };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { lines, subtotal } = await getCartDetails();
  const vat = subtotal * siteConfig.vatRate;
  const shippingFee =
    subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.shippingFee;
  const total = subtotal + vat + shippingFee;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-6 text-xl font-extrabold text-foreground">Sepetim</h1>

      {lines.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="text-sm font-semibold text-foreground">Sepetiniz boş.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-white hover:bg-accent-hover"
          >
            Alışverişe Başla
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Satırlar */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              {lines.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center gap-3 border-b border-border p-3 last:border-0"
                >
                  <div className="relative h-16 w-16 shrink-0 rounded-lg bg-surface">
                    {l.image ? (
                      <Image
                        src={l.image}
                        alt={l.productName}
                        fill
                        sizes="64px"
                        className="object-contain p-1.5 dark:mix-blend-lighten"
                      />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-full w-full p-3 text-steel">
                        <path d="M8 3h8l2 3H6l2-3ZM7 6h10v3H7zM9 9h6v12l-3 1.5L9 21V9Z" />
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/urun/${l.productSlug}`}
                      className="line-clamp-2 text-xs font-semibold text-foreground hover:text-accent"
                    >
                      {l.productName}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Boyut: {l.sizeLabel} · Kod: {l.sku}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-accent">
                      {formatPrice(l.price)} / adet
                    </p>
                  </div>
                  <CartLineControls
                    itemId={l.id}
                    qty={l.qty}
                    minQty={l.minOrderQty}
                  />
                  <p className="w-24 shrink-0 text-right text-sm font-bold text-foreground">
                    {formatPrice(l.lineTotal)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Özet */}
          <div>
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="mb-4 text-base font-bold text-foreground">Sipariş Özeti</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Ara Toplam</dt>
                  <dd className="font-semibold text-foreground">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">KDV (%{siteConfig.vatRate * 100})</dt>
                  <dd className="font-semibold text-foreground">{formatPrice(vat)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Kargo</dt>
                  <dd className={`font-semibold ${shippingFee === 0 ? "text-success" : "text-foreground"}`}>
                    {shippingFee === 0 ? "Ücretsiz" : formatPrice(shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 text-base">
                  <dt className="font-bold text-foreground">Toplam</dt>
                  <dd className="font-extrabold text-accent">{formatPrice(total)}</dd>
                </div>
              </dl>
              {shippingFee > 0 && (
                <p className="mt-3 rounded-lg bg-surface p-2.5 text-[11px] text-muted">
                  {formatPrice(siteConfig.freeShippingThreshold - subtotal)} daha
                  ekleyin, kargo ücretsiz olsun!
                </p>
              )}
              <Link
                href="/odeme"
                className="mt-4 block rounded-lg bg-accent py-3 text-center text-sm font-bold text-white hover:bg-accent-hover"
              >
                Siparişi Tamamla
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
