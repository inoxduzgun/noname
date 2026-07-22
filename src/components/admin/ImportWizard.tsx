"use client";

import { useRef, useState, useTransition } from "react";
import {
  previewImport,
  confirmImport,
  type PreviewResult,
  type ApplyResult,
} from "@/actions/excel";

const FIELD_OPTIONS = [
  { value: "", label: "— Kullanma —" },
  { value: "sku", label: "Stok Kodu" },
  { value: "price", label: "Fiyat" },
  { value: "stock", label: "Stok" },
  { value: "packQty", label: "Paket Adedi" },
  { value: "boxQty", label: "Koli Adedi" },
  { value: "minOrderQty", label: "Min. Sipariş" },
  { value: "isActive", label: "Aktif (1/0)" },
];

/** 3 adımlı içe aktarma: Yükle → Önizle (eşleştirme) → Uygula */
export default function ImportWizard() {
  const [pending, startTransition] = useTransition();
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [applied, setApplied] = useState<ApplyResult | null>(null);
  const [fileName, setFileName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function runPreview() {
    const form = formRef.current;
    if (!form) return;
    const fd = new FormData(form);
    const file = fd.get("file") as File | null;
    if (!file || file.size === 0) return;
    setFileName(file.name);
    setApplied(null);
    startTransition(async () => {
      setPreview(await previewImport(fd));
    });
  }

  function runApply() {
    if (!preview?.rows) return;
    startTransition(async () => {
      setApplied(await confirmImport(preview.rows!, fileName));
      setPreview(null);
      formRef.current?.reset();
    });
  }

  const errorRows = preview?.rows?.filter((r) => r.error) ?? [];

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-2 text-base font-bold text-foreground">İçe Aktar</h2>
      <p className="mb-4 text-sm text-muted">
        Doldurduğunuz Excel dosyasını seçin. Önce önizleme gösterilir; onaylamadan
        hiçbir değişiklik yapılmaz.
      </p>

      <form ref={formRef} className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="file"
            accept=".xlsx"
            onChange={runPreview}
            className="text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-accent-hover"
          />
          {pending && <span className="text-xs text-muted">İşleniyor...</span>}
        </div>

        {/* Alan eşleştirme */}
        {preview?.headers && preview.headers.length > 0 && (
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="mb-2 text-xs font-bold text-foreground">Kolon Eşleştirme</p>
            <div className="flex flex-wrap gap-3">
              {preview.headers.map((h) => (
                <label key={h.index} className="text-xs text-muted">
                  <span className="mb-1 block font-semibold text-foreground">
                    {h.header || `Kolon ${h.index}`}
                  </span>
                  <select
                    name={`mapping_${h.index}`}
                    defaultValue={h.field ?? ""}
                    onChange={runPreview}
                    className="rounded-lg border border-border bg-card px-2 py-1.5 text-xs text-foreground focus:border-accent focus:outline-none"
                  >
                    {FIELD_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
      </form>

      {/* Önizleme özeti */}
      {preview && !preview.ok && (
        <p className="mt-4 rounded-lg bg-danger/10 px-4 py-3 text-sm font-semibold text-danger">
          {preview.message}
        </p>
      )}
      {preview?.ok && preview.summary && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="rounded-lg bg-surface px-3 py-2">
              Toplam: <strong>{preview.summary.total}</strong>
            </span>
            <span className="rounded-lg bg-success/10 px-3 py-2 text-success">
              Güncellenecek: <strong>{preview.summary.update}</strong>
            </span>
            <span className="rounded-lg bg-danger/10 px-3 py-2 text-danger">
              Hatalı: <strong>{preview.summary.error}</strong>
            </span>
          </div>

          {errorRows.length > 0 && (
            <div className="thin-scroll max-h-48 overflow-y-auto rounded-lg border border-border">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-surface text-left text-muted">
                    <th className="p-2">Satır</th>
                    <th className="p-2">Stok Kodu</th>
                    <th className="p-2">Hata</th>
                  </tr>
                </thead>
                <tbody>
                  {errorRows.map((r) => (
                    <tr key={r.rowNumber} className="border-t border-border">
                      <td className="p-2">{r.rowNumber}</td>
                      <td className="p-2 font-mono">{r.sku || "—"}</td>
                      <td className="p-2 text-danger">{r.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <button
            type="button"
            disabled={pending || preview.summary.update === 0}
            onClick={runApply}
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {pending
              ? "Uygulanıyor..."
              : `${preview.summary.update} Satırı Uygula`}
          </button>
        </div>
      )}

      {/* Sonuç */}
      {applied && (
        <p
          className={`mt-4 rounded-lg px-4 py-3 text-sm font-semibold ${
            applied.ok ? "bg-success/10 text-success" : "bg-danger/10 text-danger"
          }`}
        >
          {applied.message}
        </p>
      )}
    </div>
  );
}
