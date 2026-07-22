/**
 * Kaynak site izi denetimi: veritabanı + public dosya adları + src kaynak kodu
 * "kromar | krmr | krm | whtworth | paslnamaz | kromarcivata" kalıplarını tarar.
 * Beklenen sonuç: 0 bulgu.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const PATTERN = /(kromar|krmr|\bkrm\b|krm-|whtworth|paslnamaz)/i;

let findings = 0;
function report(where: string, what: string) {
  findings++;
  console.log(`  ! ${where}: ${what.slice(0, 120)}`);
}

async function main() {
  // 1) Veritabanı
  const cats = await db.category.findMany();
  for (const c of cats) {
    if (PATTERN.test(c.name)) report(`kategori#${c.id} ad`, c.name);
    if (PATTERN.test(c.slug)) report(`kategori#${c.id} slug`, c.slug);
    if (c.image && PATTERN.test(c.image)) report(`kategori#${c.id} görsel`, c.image);
  }

  const prods = await db.product.findMany({ include: { images: true, variants: true } });
  for (const p of prods) {
    if (PATTERN.test(p.name)) report(`ürün#${p.id} ad`, p.name);
    if (PATTERN.test(p.slug)) report(`ürün#${p.id} slug`, p.slug);
    if (p.baseSku && PATTERN.test(p.baseSku)) report(`ürün#${p.id} sku`, p.baseSku);
    if (p.descriptionHtml) {
      const m = PATTERN.exec(p.descriptionHtml);
      if (m) {
        const i = p.descriptionHtml.toLowerCase().indexOf(m[1].toLowerCase());
        report(`ürün#${p.id} (${p.slug}) açıklama`, p.descriptionHtml.slice(Math.max(0, i - 40), i + 60));
      }
      if (/kromarcivata\.com/i.test(p.descriptionHtml))
        report(`ürün#${p.id} açıklama`, "kaynak site linki");
      if (/<img/i.test(p.descriptionHtml))
        report(`ürün#${p.id} açıklama`, "hotlink <img> kalmış");
      if (/\b0\s*\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}\b/.test(p.descriptionHtml))
        report(`ürün#${p.id} açıklama`, "telefon numarası kalmış");
    }
    if (PATTERN.test(p.searchText)) report(`ürün#${p.id} searchText`, p.searchText.slice(0, 80));
    for (const v of p.variants) if (PATTERN.test(v.sku)) report(`varyant#${v.id} sku`, v.sku);
    for (const img of p.images) if (PATTERN.test(img.url)) report(`görsel#${img.id}`, img.url);
  }

  // 2) public dosya adları
  for (const dir of ["public/images/products", "public/images/categories"]) {
    const full = path.join(__dirname, "..", dir);
    if (!fs.existsSync(full)) continue;
    for (const f of fs.readdirSync(full)) {
      if (PATTERN.test(f)) report(dir, f);
    }
  }

  // 3) src kaynak kodu + config
  const scan = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fp = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(fp);
      else if (/\.(ts|tsx|css|md)$/.test(entry.name)) {
        const text = fs.readFileSync(fp, "utf-8");
        const m = PATTERN.exec(text);
        // README'de bilinçli uyarı var; onu atla
        if (m && !fp.endsWith("README.md")) report(fp, m[1]);
      }
    }
  };
  scan(path.join(__dirname, "..", "src"));
  const cfg = fs.readFileSync(path.join(__dirname, "..", "site.config.ts"), "utf-8");
  if (PATTERN.test(cfg)) report("site.config.ts", PATTERN.exec(cfg)![1]);

  console.log(
    findings === 0
      ? "✓ Temiz: hiçbir kaynak site izi bulunamadı."
      : `✗ ${findings} bulgu var — yukarıya bakın.`
  );
  if (findings > 0) process.exitCode = 1;
}

main().finally(() => db.$disconnect());
