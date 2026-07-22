import type { Metadata } from "next";
import { db } from "@/lib/db";
import StatusButtons from "@/components/admin/StatusButtons";
import { updateQuoteStatus } from "@/actions/admin";

export const metadata: Metadata = { title: "Teklif Talepleri" };
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  NEW: "Yeni",
  QUOTED: "Teklif Verildi",
  CLOSED: "Kapatıldı",
};

export default async function AdminQuotesPage() {
  const quotes = await db.quoteRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-foreground">
        Toptan Teklif Talepleri
      </h2>
      {quotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          Henüz teklif talebi yok.
        </div>
      ) : (
        <div className="space-y-3">
          {quotes.map((q) => (
            <div key={q.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {q.companyName}{" "}
                    <span className="ml-1 rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted">
                      {STATUS_LABELS[q.status] ?? q.status}
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    {q.contactName} · {q.phone} · {q.email}
                  </p>
                  <p className="text-[11px] text-muted">
                    {q.createdAt.toLocaleString("tr-TR")}
                  </p>
                </div>
                <StatusButtons
                  id={q.id}
                  action={updateQuoteStatus}
                  statuses={STATUS_LABELS}
                  current={q.status}
                />
              </div>
              <p className="mt-2 rounded-lg bg-surface p-3 text-sm text-foreground">
                {q.productText}
              </p>
              {(q.quantityText || q.note) && (
                <p className="mt-2 text-xs text-muted">
                  {q.quantityText && <>Miktar: {q.quantityText} · </>}
                  {q.note && <>Not: {q.note}</>}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
