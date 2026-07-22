"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createOrder } from "@/actions/checkout";

const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

export default function CheckoutForm({
  cardPaymentEnabled,
}: {
  cardPaymentEnabled: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createOrder(formData);
      if (res.ok && res.orderNumber) {
        router.push(`/siparis/${res.orderNumber}`);
      } else {
        setError(res.message);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Teslimat bilgileri */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-base font-bold text-foreground">Teslimat Bilgileri</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="fullName" required placeholder="Ad Soyad *" className={inputCls} />
          <input name="phone" required placeholder="Telefon *" className={inputCls} />
          <input name="email" type="email" required placeholder="E-posta *" className={inputCls} />
          <div className="grid grid-cols-2 gap-3">
            <input name="city" required placeholder="İl *" className={inputCls} />
            <input name="district" placeholder="İlçe" className={inputCls} />
          </div>
          <textarea
            name="shippingAddress"
            required
            rows={3}
            placeholder="Açık Adres *"
            className={`${inputCls} sm:col-span-2`}
          />
          <textarea
            name="note"
            rows={2}
            placeholder="Sipariş notu (isteğe bağlı)"
            className={`${inputCls} sm:col-span-2`}
          />
        </div>
      </div>

      {/* Ödeme yöntemi */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 text-base font-bold text-foreground">Ödeme Yöntemi</h2>
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-accent bg-accent/5 p-3.5">
            <input type="radio" name="paymentMethod" value="BANK_TRANSFER" defaultChecked className="accent-accent" />
            <div>
              <p className="text-sm font-bold text-foreground">Havale / EFT</p>
              <p className="text-xs text-muted">
                Sipariş sonrası IBAN bilgilerimiz gösterilir. Ödemenizi yaptıktan sonra
                havale bildirim formunu doldurmanız yeterlidir.
              </p>
            </div>
          </label>
          <label
            className={`flex items-center gap-3 rounded-lg border border-border p-3.5 ${
              cardPaymentEnabled ? "cursor-pointer" : "cursor-not-allowed opacity-50"
            }`}
          >
            <input type="radio" name="paymentMethod" value="CARD" disabled={!cardPaymentEnabled} className="accent-accent" />
            <div>
              <p className="text-sm font-bold text-foreground">
                Kredi Kartı{" "}
                {!cardPaymentEnabled && (
                  <span className="ml-1 rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold text-muted">
                    Yakında
                  </span>
                )}
              </p>
              <p className="text-xs text-muted">Online kart ödemesi yakında aktif olacaktır.</p>
            </div>
          </label>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent py-3.5 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Sipariş oluşturuluyor..." : "Siparişi Onayla"}
      </button>
      <p className="text-center text-[11px] text-muted">
        Siparişi onaylayarak{" "}
        <Link href="/sayfa/mesafeli-satis-sozlesmesi" className="underline">
          Mesafeli Satış Sözleşmesi
        </Link>
        &apos;ni kabul etmiş olursunuz.
      </p>
    </form>
  );
}
