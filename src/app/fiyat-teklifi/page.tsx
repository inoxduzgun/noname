import type { Metadata } from "next";
import FormShell, { inputCls } from "@/components/forms/FormShell";
import { submitQuoteRequest } from "@/actions/forms";

export const metadata: Metadata = { title: "Toptan Fiyat Teklifi Al" };

export default function QuotePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-xl font-extrabold text-foreground">
        Toptan Fiyat Teklifi Al
      </h1>
      <p className="mb-6 text-sm text-muted">
        Toplu alımlarınız için formu doldurun; satış ekibimiz en kısa sürede size özel
        fiyat teklifi ile dönüş yapsın.
      </p>
      <div className="rounded-2xl border border-border bg-card p-6">
        <FormShell action={submitQuoteRequest} submitLabel="Teklif Talebi Gönder">
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="companyName" required placeholder="Firma Adı *" className={inputCls} />
            <input name="contactName" required placeholder="Yetkili Kişi *" className={inputCls} />
            <input name="phone" required placeholder="Telefon *" className={inputCls} />
            <input name="email" type="email" required placeholder="E-posta *" className={inputCls} />
          </div>
          <textarea
            name="productText"
            required
            rows={4}
            placeholder="Talep edilen ürünler (ürün adı, DIN kodu, ölçü...) *"
            className={inputCls}
          />
          <input name="quantityText" placeholder="Talep edilen miktar (örn. 10.000 adet)" className={inputCls} />
          <textarea name="note" rows={2} placeholder="Ek not (isteğe bağlı)" className={inputCls} />
        </FormShell>
      </div>
    </div>
  );
}
