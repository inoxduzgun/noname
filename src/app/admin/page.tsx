import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Yönetim Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [products, variants, noPrice, orders, awaitingPayment, quotes, notices, customers] =
    await Promise.all([
      db.product.count(),
      db.productVariant.count(),
      db.productVariant.count({ where: { OR: [{ price: null }, { price: { lte: 0 } }] } }),
      db.order.count(),
      db.order.count({ where: { status: "AWAITING_PAYMENT" } }),
      db.quoteRequest.count({ where: { status: "NEW" } }),
      db.bankTransferNotice.count({ where: { status: "NEW" } }),
      db.user.count({ where: { role: "CUSTOMER" } }),
    ]);

  const cards = [
    { label: "Ürün", value: products, href: "/admin/urunler" },
    { label: "Varyant", value: variants, href: "/admin/urunler" },
    { label: "Fiyatsız Varyant", value: noPrice, href: "/admin/excel", warn: noPrice > 0 },
    { label: "Sipariş", value: orders, href: "/admin/siparisler" },
    { label: "Ödeme Bekleyen", value: awaitingPayment, href: "/admin/siparisler", warn: awaitingPayment > 0 },
    { label: "Yeni Teklif Talebi", value: quotes, href: "/admin/teklifler", warn: quotes > 0 },
    { label: "Yeni Havale Bildirimi", value: notices, href: "/admin/havale-bildirimleri", warn: notices > 0 },
    { label: "Müşteri", value: customers, href: "/admin/musteriler" },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={`rounded-xl border p-4 transition-colors hover:border-accent ${
              c.warn ? "border-accent/50 bg-accent/5" : "border-border bg-card"
            }`}
          >
            <p className="text-2xl font-extrabold text-foreground">
              {c.value.toLocaleString("tr-TR")}
            </p>
            <p className="text-xs font-semibold text-muted">{c.label}</p>
          </Link>
        ))}
      </div>
      {noPrice > 0 && (
        <p className="mt-6 rounded-xl border border-accent/40 bg-accent/5 p-4 text-sm text-foreground">
          💡 <strong>{noPrice.toLocaleString("tr-TR")}</strong> varyantın fiyatı henüz
          girilmemiş. Fiyatları toplu girmek için{" "}
          <Link href="/admin/excel" className="font-bold text-accent underline">
            Excel İçe/Dışa Aktar
          </Link>{" "}
          sayfasını kullanabilirsiniz.
        </p>
      )}
    </div>
  );
}
