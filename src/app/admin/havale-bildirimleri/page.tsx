import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import StatusButtons from "@/components/admin/StatusButtons";
import { updateNoticeStatus } from "@/actions/admin";

export const metadata: Metadata = { title: "Havale Bildirimleri" };
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  NEW: "Yeni",
  MATCHED: "Eşleşti",
  REJECTED: "Reddedildi",
};

export default async function AdminNoticesPage() {
  const notices = await db.bankTransferNotice.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-foreground">Havale Bildirimleri</h2>
      {notices.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          Henüz havale bildirimi yok.
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {n.fullName} — {formatPrice(n.amount)}
                  </p>
                  <p className="text-xs text-muted">
                    {n.bankName} · {n.transferDate}
                    {n.orderNumber && (
                      <>
                        {" "}
                        · Sipariş:{" "}
                        <span className="font-semibold text-foreground">
                          {n.orderNumber}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="text-[11px] text-muted">
                    {n.createdAt.toLocaleString("tr-TR")}
                  </p>
                  {n.note && <p className="mt-1 text-xs text-muted">Not: {n.note}</p>}
                </div>
                <StatusButtons
                  id={n.id}
                  action={updateNoticeStatus}
                  statuses={STATUS_LABELS}
                  current={n.status}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
