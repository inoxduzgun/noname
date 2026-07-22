import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Hesabım" };

export default async function AccountPage() {
  const session = await auth();
  const userId = parseInt(session!.user.id, 10);
  const orderCount = await db.order.count({ where: { userId } });
  const lastOrder = await db.order.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold text-foreground">Hesabım</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted">Toplam Sipariş</p>
          <p className="text-2xl font-extrabold text-foreground">{orderCount}</p>
          <Link href="/hesap/siparisler" className="text-xs font-semibold text-accent hover:underline">
            Siparişlerimi gör →
          </Link>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted">Son Sipariş</p>
          {lastOrder ? (
            <>
              <p className="text-sm font-bold text-foreground">{lastOrder.orderNumber}</p>
              <p className="text-xs text-muted">
                {lastOrder.createdAt.toLocaleDateString("tr-TR")}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">Henüz siparişiniz yok.</p>
          )}
        </div>
      </div>
    </div>
  );
}
