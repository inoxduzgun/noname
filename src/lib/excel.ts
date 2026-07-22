import ExcelJS from "exceljs";
import { db } from "@/lib/db";

export const EXPORT_COLUMNS = [
  { key: "sku", header: "StokKodu" },
  { key: "productName", header: "UrunAdi" },
  { key: "sizeLabel", header: "Boyut" },
  { key: "price", header: "Fiyat" },
  { key: "stock", header: "Stok" },
  { key: "packQty", header: "PaketAdedi" },
  { key: "boxQty", header: "KoliAdedi" },
  { key: "minOrderQty", header: "MinSiparis" },
  { key: "isActive", header: "Aktif" },
] as const;

/** Tüm varyantları tek sayfalık xlsx olarak üretir */
export async function buildExportWorkbook(): Promise<ExcelJS.Buffer> {
  const variants = await db.productVariant.findMany({
    orderBy: { sku: "asc" },
    include: { product: { select: { name: true } } },
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Urunler");
  ws.columns = EXPORT_COLUMNS.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.key === "productName" ? 55 : c.key === "sku" ? 28 : 12,
  }));
  ws.getRow(1).font = { bold: true };

  for (const v of variants) {
    ws.addRow({
      sku: v.sku,
      productName: v.product.name,
      sizeLabel: v.sizeLabel,
      price: v.price ?? "",
      stock: v.stock,
      packQty: v.packQty ?? "",
      boxQty: v.boxQty ?? "",
      minOrderQty: v.minOrderQty,
      isActive: v.isActive ? 1 : 0,
    });
  }

  return wb.xlsx.writeBuffer();
}

// ---------------- İçe aktarma ----------------

export interface ImportRow {
  rowNumber: number;
  sku: string;
  price: number | null;
  stock: number | null;
  packQty: number | null;
  boxQty: number | null;
  minOrderQty: number | null;
  isActive: boolean | null;
  error?: string;
  action?: "update" | "not-found";
  productName?: string;
}

/** Başlık adı → alan eşleştirme (bulanık) */
export function matchHeader(header: string): string | null {
  const h = header
    .toLocaleLowerCase("tr-TR")
    .replace(/[^a-z0-9ğüşöçı]/g, "");
  if (/(stokkodu|sku|kod|urunkodu)/.test(h)) return "sku";
  if (/(fiyat|price|birimfiyat)/.test(h)) return "price";
  if (/(stok|stock|adet$|miktar)/.test(h) && !/kodu/.test(h)) return "stock";
  if (/(paket)/.test(h)) return "packQty";
  if (/(koli)/.test(h)) return "boxQty";
  if (/(min|minimum)/.test(h)) return "minOrderQty";
  if (/(aktif|active|durum)/.test(h)) return "isActive";
  return null;
}

function parseNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = String(v).trim().replace(/\./g, "").replace(",", ".");
  // "1.234,56" ve "1234.56" biçimlerini destekle
  const direct = parseFloat(String(v).trim().replace(",", "."));
  const alt = parseFloat(s);
  const n = Number.isFinite(direct) ? direct : alt;
  return Number.isFinite(n) ? n : null;
}

/**
 * Yüklenen xlsx dosyasını okur, alanları eşleştirir, satırları doğrular.
 * mapping: kolonIndex -> alan adı ("sku" | "price" | ...)
 */
export async function parseImportFile(
  buffer: Buffer,
  mappingOverride?: Record<number, string>
): Promise<{
  headers: { index: number; header: string; field: string | null }[];
  rows: ImportRow[];
}> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return { headers: [], rows: [] };

  // Başlıklar
  const headerRow = ws.getRow(1);
  const headers: { index: number; header: string; field: string | null }[] = [];
  headerRow.eachCell({ includeEmpty: false }, (cell, col) => {
    const text = String(cell.value ?? "").trim();
    headers.push({
      index: col,
      header: text,
      field: mappingOverride?.[col] ?? matchHeader(text),
    });
  });

  const fieldByCol = new Map<number, string>();
  for (const h of headers) if (h.field) fieldByCol.set(h.index, h.field);

  const skuSeen = new Set<string>();
  const rows: ImportRow[] = [];

  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const r: ImportRow = {
      rowNumber,
      sku: "",
      price: null,
      stock: null,
      packQty: null,
      boxQty: null,
      minOrderQty: null,
      isActive: null,
    };
    let hasAny = false;
    row.eachCell({ includeEmpty: false }, (cell, col) => {
      const field = fieldByCol.get(col);
      if (!field) return;
      const raw = cell.value;
      hasAny = true;
      if (field === "sku") {
        r.sku = String((raw as { result?: unknown })?.result ?? raw ?? "").trim();
      } else if (field === "isActive") {
        const s = String(raw ?? "").toLocaleLowerCase("tr-TR").trim();
        r.isActive = s === "" ? null : ["1", "evet", "aktif", "true"].includes(s);
      } else {
        const n = parseNum(raw);
        (r as unknown as Record<string, number | null>)[field] = n;
      }
    });
    if (!hasAny) return;

    // Doğrulama
    if (!r.sku) r.error = "Stok kodu boş.";
    else if (skuSeen.has(r.sku)) r.error = "Stok kodu dosyada tekrar ediyor.";
    else if (r.price != null && r.price < 0) r.error = "Fiyat negatif olamaz.";
    else if (r.stock != null && (r.stock < 0 || !Number.isInteger(r.stock)))
      r.error = "Stok negatif/ondalıklı olamaz.";
    if (r.sku) skuSeen.add(r.sku);
    rows.push(r);
  });

  // Var olan SKU'ları işaretle
  const skus = rows.filter((r) => !r.error).map((r) => r.sku);
  const existing = await db.productVariant.findMany({
    where: { sku: { in: skus } },
    select: { sku: true, product: { select: { name: true } } },
  });
  const existingMap = new Map(existing.map((e) => [e.sku, e.product.name]));
  for (const r of rows) {
    if (r.error) continue;
    if (existingMap.has(r.sku)) {
      r.action = "update";
      r.productName = existingMap.get(r.sku);
    } else {
      r.action = "not-found";
      r.error = "Bu stok kodu sistemde bulunamadı.";
    }
  }

  return { headers, rows };
}

/** Doğrulanan satırları uygular (upsert: yalnızca mevcut varyantları günceller) */
export async function applyImport(rows: ImportRow[], fileName: string) {
  let updated = 0;
  let failed = 0;
  const errors: { row: number; sku: string; error: string }[] = [];

  for (const r of rows) {
    if (r.error || r.action !== "update") {
      failed++;
      if (r.error) errors.push({ row: r.rowNumber, sku: r.sku, error: r.error });
      continue;
    }
    try {
      await db.productVariant.update({
        where: { sku: r.sku },
        data: {
          ...(r.price != null ? { price: r.price } : {}),
          ...(r.stock != null ? { stock: r.stock } : {}),
          ...(r.packQty != null ? { packQty: r.packQty } : {}),
          ...(r.boxQty != null ? { boxQty: r.boxQty } : {}),
          ...(r.minOrderQty != null ? { minOrderQty: r.minOrderQty } : {}),
          ...(r.isActive != null ? { isActive: r.isActive } : {}),
        },
      });
      updated++;
    } catch (e) {
      failed++;
      errors.push({ row: r.rowNumber, sku: r.sku, error: String(e) });
    }
  }

  await db.importLog.create({
    data: {
      fileName,
      totalRows: rows.length,
      created: 0,
      updated,
      failed,
      errorReport: errors.length ? JSON.stringify(errors) : null,
    },
  });

  return { updated, failed, errors };
}
