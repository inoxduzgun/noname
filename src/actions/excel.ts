"use server";

import { auth } from "@/lib/auth";
import { parseImportFile, applyImport, type ImportRow } from "@/lib/excel";
import { refreshSearchIndex } from "@/lib/search";

export interface PreviewResult {
  ok: boolean;
  message: string;
  headers?: { index: number; header: string; field: string | null }[];
  rows?: ImportRow[];
  summary?: { update: number; error: number; total: number };
}

async function requireAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

/** Adım 1-2: dosyayı oku, eşleştir, önizleme döndür */
export async function previewImport(formData: FormData): Promise<PreviewResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };

  const file = formData.get("file") as File | null;
  if (!file) return { ok: false, message: "Dosya seçin." };
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return { ok: false, message: "Yalnızca .xlsx dosyaları desteklenir." };
  }

  // Alan eşleştirme override'ları: mapping_<kolonIndex> = alan
  const mapping: Record<number, string> = {};
  for (const [key, value] of formData.entries()) {
    const m = /^mapping_(\d+)$/.exec(key);
    if (m && typeof value === "string" && value) {
      mapping[parseInt(m[1], 10)] = value;
    }
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { headers, rows } = await parseImportFile(
    buffer,
    Object.keys(mapping).length ? mapping : undefined
  );

  if (!headers.some((h) => h.field === "sku")) {
    return {
      ok: false,
      message:
        "Stok kodu kolonu bulunamadı. Kolon eşleştirmesini kontrol edin (StokKodu / SKU).",
      headers,
      rows: [],
    };
  }

  const update = rows.filter((r) => r.action === "update" && !r.error).length;
  const error = rows.filter((r) => r.error).length;

  return {
    ok: true,
    message: "Önizleme hazır.",
    headers,
    rows,
    summary: { update, error, total: rows.length },
  };
}

export interface ApplyResult {
  ok: boolean;
  message: string;
  updated?: number;
  failed?: number;
  errors?: { row: number; sku: string; error: string }[];
}

/** Adım 3: onaylanan satırları uygula */
export async function confirmImport(
  rows: ImportRow[],
  fileName: string
): Promise<ApplyResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };
  if (!rows?.length) return { ok: false, message: "Uygulanacak satır yok." };

  const result = await applyImport(rows, fileName);
  refreshSearchIndex();

  return {
    ok: true,
    message: `${result.updated} satır güncellendi, ${result.failed} satır atlandı/hatalı.`,
    updated: result.updated,
    failed: result.failed,
    errors: result.errors,
  };
}
