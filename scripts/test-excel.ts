/**
 * Excel turu testi: export → 5 satıra fiyat/stok yaz → parse → apply → doğrula.
 */
import ExcelJS from "exceljs";
import { buildExportWorkbook, parseImportFile, applyImport } from "../src/lib/excel";
import { db } from "../src/lib/db";

async function main() {
  // 1) Export
  const buf = await buildExportWorkbook();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf as unknown as ArrayBuffer);
  const ws = wb.worksheets[0];
  console.log("Export satır sayısı:", ws.rowCount - 1);

  // 2) İlk 5 veri satırına fiyat/stok yaz + 1 bozuk satır ekle
  const skus: string[] = [];
  for (let r = 2; r <= 6; r++) {
    const row = ws.getRow(r);
    row.getCell(4).value = 10 + r; // Fiyat
    row.getCell(5).value = 100 * r; // Stok
    skus.push(String(row.getCell(1).value));
  }
  ws.addRow(["OLMAYAN-SKU-999", "Test", "1X1", 5, 10, "", "", 1, 1]); // hatalı satır
  const modified = Buffer.from(await wb.xlsx.writeBuffer());

  // 3) Parse + önizleme
  const { rows } = await parseImportFile(modified);
  const update = rows.filter((r) => r.action === "update" && !r.error).length;
  const errors = rows.filter((r) => r.error).length;
  console.log(`Önizleme: ${rows.length} satır, ${update} güncellenecek, ${errors} hatalı`);

  // 4) Apply
  const result = await applyImport(rows, "test-roundtrip.xlsx");
  console.log(`Uygulandı: ${result.updated} güncellendi, ${result.failed} hatalı`);

  // 5) Doğrula
  const check = await db.productVariant.findMany({
    where: { sku: { in: skus } },
    select: { sku: true, price: true, stock: true },
  });
  for (const c of check) console.log(` ${c.sku}: fiyat=${c.price} stok=${c.stock}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
