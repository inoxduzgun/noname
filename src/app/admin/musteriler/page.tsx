import type { Metadata } from "next";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Müşteriler" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await db.user.findMany({
    where: { role: "CUSTOMER" },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { orders: { select: { total: true } } },
  });

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-foreground">
        Müşteriler <span className="text-muted">({customers.length})</span>
      </h2>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border bg-surface text-left text-xs text-muted">
              <th className="p-3">Ad Soyad</th>
              <th className="p-3">E-posta</th>
              <th className="p-3">Telefon</th>
              <th className="p-3">Sipariş</th>
              <th className="p-3">Kayıt</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="p-3 font-semibold text-foreground">{c.name}</td>
                <td className="p-3 text-muted">{c.email}</td>
                <td className="p-3 text-muted">{c.phone ?? "—"}</td>
                <td className="p-3 text-muted">{c.orders.length}</td>
                <td className="p-3 text-xs text-muted">
                  {c.createdAt.toLocaleDateString("tr-TR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
