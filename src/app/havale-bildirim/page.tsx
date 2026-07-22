import type { Metadata } from "next";
import FormShell, { inputCls } from "@/components/forms/FormShell";
import { submitBankTransferNotice } from "@/actions/forms";
import { siteConfig } from "../../../site.config";

export const metadata: Metadata = { title: "Havale Bildirim Formu" };

export default function BankTransferPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-xl font-extrabold text-foreground">
        Havale Bildirim Formu
      </h1>
      <p className="mb-6 text-sm text-muted">
        Havale/EFT ile yaptığınız ödemeyi bildirin; siparişiniz onaylanıp hazırlanmaya
        başlansın.
      </p>

      <div className="mb-6 space-y-3">
        {siteConfig.bankAccounts.map((b) => (
          <div key={b.iban} className="rounded-lg border border-border bg-surface p-4">
            <p className="text-sm font-bold text-foreground">{b.bank}</p>
            <p className="text-xs text-muted">{b.holder}</p>
            <p className="mt-1 font-mono text-sm font-semibold text-accent">{b.iban}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6">
        <FormShell action={submitBankTransferNotice} submitLabel="Bildirimi Gönder">
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="orderNumber" placeholder="Sipariş No (varsa)" className={inputCls} />
            <input name="fullName" required placeholder="Ad Soyad *" className={inputCls} />
            <input name="bankName" required placeholder="Gönderilen Banka *" className={inputCls} />
            <input
              name="amount"
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Tutar (TL) *"
              className={inputCls}
            />
            <input name="transferDate" required type="date" className={inputCls} />
          </div>
          <textarea name="note" rows={2} placeholder="Not (isteğe bağlı)" className={inputCls} />
        </FormShell>
      </div>
    </div>
  );
}
