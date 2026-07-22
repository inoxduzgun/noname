import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCartDetails } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { siteConfig } from "../../../site.config";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = { title: "Ödeme" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { lines, subtotal } = await getCartDetails();
  if (lines.length === 0) redirect("/sepet");

  const vat = subtotal * siteConfig.vatRate;
  const shippingFee =
    subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.shippingFee;
  const total = subtotal + vat + shippingFee;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-6 text-xl font-extrabold text-foreground">Siparişi Tamamla</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CheckoutForm cardPaymentEnabled={siteConfig.features.cardPaymentEnabled} />
        </div>
        <div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-base font-bold text-foreground">Sipariş Özeti</h2>
            <ul className="mb-3 space-y-2 border-b border-border pb-3">
              {lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-2 text-xs">
                  <span className="text-muted">
                    {l.productName} ({l.sizeLabel}) × {l.qty}
                  </span>
                  <span className="shrink-0 font-semibold text-foreground">
                    {formatPrice(l.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Ara Toplam</dt>
                <dd className="font-semibold text-foreground">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">KDV</dt>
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
          </div>
        </div>
      </div>
    </div>
  );
}
