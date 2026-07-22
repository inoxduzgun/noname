"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { loginUser, registerUser } from "@/actions/auth";

const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

export default function AuthForms({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res =
        mode === "login" ? await loginUser(formData) : await registerUser(formData);
      if (res.ok) {
        router.push("/hesap");
        router.refresh();
      } else {
        setError(res.message);
      }
    });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-border bg-card p-7">
        <h1 className="mb-1 text-xl font-extrabold text-foreground">
          {mode === "login" ? "Üye Girişi" : "Yeni Üyelik"}
        </h1>
        <p className="mb-6 text-sm text-muted">
          {mode === "login"
            ? "Hesabınıza giriş yapın."
            : "Birkaç saniyede üyeliğinizi oluşturun."}
        </p>

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <input name="name" required placeholder="Ad Soyad *" className={inputCls} />
              <input name="phone" placeholder="Telefon" className={inputCls} />
            </>
          )}
          <input name="email" type="email" required placeholder="E-posta *" className={inputCls} />
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Şifre *"
            className={inputCls}
          />

          {error && (
            <p className="rounded-lg bg-danger/10 px-3 py-2.5 text-xs font-semibold text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-accent py-3 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {pending
              ? "İşleniyor..."
              : mode === "login"
                ? "Giriş Yap"
                : "Üye Ol"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          {mode === "login" ? (
            <>
              Hesabınız yok mu?{" "}
              <Link href="/kayit" className="font-semibold text-accent hover:underline">
                Üye olun
              </Link>
            </>
          ) : (
            <>
              Zaten üye misiniz?{" "}
              <Link href="/giris" className="font-semibold text-accent hover:underline">
                Giriş yapın
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
