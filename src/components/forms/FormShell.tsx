"use client";

import { useState, useTransition } from "react";
import type { FormResult } from "@/actions/forms";

export const inputCls =
  "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

/**
 * Server action'a bağlı basit form kabuğu:
 * gönderim durumu + başarı/hata mesajı yönetir.
 */
export default function FormShell({
  action,
  submitLabel,
  children,
  resetOnSuccess = true,
}: {
  action: (formData: FormData) => Promise<FormResult>;
  submitLabel: string;
  children: React.ReactNode;
  resetOnSuccess?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<FormResult | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setResult(null);
    startTransition(async () => {
      const res = await action(formData);
      setResult(res);
      if (res.ok && resetOnSuccess) form.reset();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {children}
      {result && (
        <p
          className={`rounded-lg px-4 py-3 text-sm font-semibold ${
            result.ok ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          }`}
        >
          {result.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent py-3 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-60"
      >
        {pending ? "Gönderiliyor..." : submitLabel}
      </button>
    </form>
  );
}
