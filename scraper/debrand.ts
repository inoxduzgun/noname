/**
 * Kaynak site izlerini temizler (tekrar çalıştırılabilir):
 * - Kategori/ürün adlarındaki "KRM ####" kodlarını kendi önekimize çevirir (site.config)
 * - Slug'lardaki krm- önekini ve kaynak siteye özgü yazım hatalarını düzeltir
 * - Stok kodlarını kendi formatımızla yeniden üretir (INX-00001-6X30)
 * - Açıklamalardan marka adı, telefonlar, linkler, hotlink <img> ve Word stillerini temizler
 * - Görsel dosya adlarını ürün bazlı nötr adlarla değiştirir
 * - searchText alanlarını yeniden üretir
 *
 * NOT: seed-catalog.ts yeniden çalıştırılırsa bu script de yeniden çalıştırılmalıdır.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { PrismaClient } from "@prisma/client";
import { siteConfig } from "../site.config";

const db = new PrismaClient();
const CODE = siteConfig.catalogCodePrefix; // "INX"
const SKU = siteConfig.skuPrefix; // "INX"
const IMG_DIR = path.join(__dirname, "..", "public", "images", "products");

// ---------- ad / slug dönüşümleri ----------

function cleanName(name: string): string {
  return name
    .replace(/\bKRMR\s*/gi, `${CODE} `)
    .replace(/\bKRM\b/gi, CODE)
    .replace(/\bWHTWORTH\b/gi, "WHITWORTH")
    .replace(/\bPASLNAMAZ\b/gi, "PASLANMAZ")
    .replace(/kromar/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function cleanSlug(slug: string): string {
  return slug
    .replace(/^krm-/, `${CODE.toLowerCase()}-`)
    .replace(/-krm-/g, `-${CODE.toLowerCase()}-`)
    .replace(/whtworth/g, "whitworth")
    .replace(/paslnamaz/g, "paslanmaz")
    .replace(/kromar/g, "");
}

// ---------- açıklama temizliği ----------

function cleanDescription(html: string | null): string | null {
  if (!html) return null;
  let s = html;

  // Hotlink görseller ve tehlikeli etiketler tamamen gitsin
  s = s.replace(/<img\b[^>]*>/gi, "");
  s = s.replace(/<(script|iframe|object|embed)\b[\s\S]*?<\/\1>/gi, "");

  // Kaynak siteye giden linkler: etiket kalksın, içerik kalsın
  s = s.replace(/<a\b[^>]*kromar[^>]*>([\s\S]*?)<\/a>/gi, "$1");
  s = s.replace(/https?:\/\/[^\s"'<>]*kromar[^\s"'<>]*/gi, "");

  // Marka ve kod izleri
  s = s.replace(/\bKRMR\s*\d+\b/gi, ""); // stok kodu referansları silinir
  s = s.replace(/\bKRM\b/gi, CODE); // katalog kodu öneki bize döner
  s = s.replace(/kromar(\s+(civata|c[ıi]vata|paslanmaz))*/gi, "");
  s = s.replace(/\bWHTWORTH\b/gi, "WHITWORTH");
  s = s.replace(/\bPASLNAMAZ\b/gi, "PASLANMAZ");

  // Telefon numaraları (0216 593 43 47, 0216-593..., 05xx  vb.)
  s = s.replace(/\b0\s*\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}\b/g, "");
  s = s.replace(/\b0[125]\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g, "");

  // E-posta adresleri
  s = s.replace(/[\w.-]+@[\w.-]+\.\w+/g, "");

  // Word/MSO stil şişkinliği: style ve Mso class'ları atılır (tablolar korunur)
  s = s.replace(/\sstyle="[^"]*"/gi, "");
  s = s.replace(/\sclass="Mso[^"]*"/gi, "");
  s = s.replace(/<o:p>[\s\S]*?<\/o:p>/gi, "");
  s = s.replace(/<!--\[if[\s\S]*?<!\[endif\]-->/gi, "");

  // Ardışık boşluk / boş span temizliği
  s = s.replace(/<span>\s*<\/span>/gi, "");
  s = s.replace(/[ \t]{2,}/g, " ");

  return s.trim() || null;
}

// ---------- ana akış ----------

async function main() {
  // 1) Kategoriler
  const cats = await db.category.findMany();
  let catRenamed = 0;
  for (const c of cats) {
    const name = cleanName(c.name);
    const slug = cleanSlug(c.slug);
    if (name !== c.name || slug !== c.slug) {
      await db.category.update({ where: { id: c.id }, data: { name, slug } });
      catRenamed++;
    }
  }
  console.log(`Kategori güncellendi: ${catRenamed}`);

  // 2) Ürünler: ad, slug, baseSku, açıklama, searchText
  const products = await db.product.findMany({
    orderBy: { id: "asc" },
    include: { variants: { orderBy: { id: "asc" } }, category: { select: { name: true } } },
  });

  let seq = 0;
  for (const p of products) {
    seq++;
    const name = cleanName(p.name);
    const slug = cleanSlug(p.slug);
    const baseSku = `${SKU}-${String(seq).padStart(5, "0")}`;
    const descriptionHtml = cleanDescription(p.descriptionHtml);
    const sizeText = p.variants.map((v) => v.sizeLabel).join(" ");
    const searchText = [name, cleanName(p.category.name), baseSku, sizeText].join(" ");

    await db.product.update({
      where: { id: p.id },
      data: { name, slug, baseSku, descriptionHtml, searchText },
    });

    for (const v of p.variants) {
      const sku = `${baseSku}-${v.sizeLabel}`.replace(/\s+/g, "");
      if (sku !== v.sku) {
        await db.productVariant.update({ where: { id: v.id }, data: { sku } });
      }
    }
    if (seq % 100 === 0) console.log(`  ${seq}/${products.length} ürün...`);
  }
  console.log(`Ürün güncellendi: ${seq} (stok kodları ${SKU}-00001..${SKU}-${String(seq).padStart(5, "0")})`);

  // 3) Görsel dosya adları: eski (kaynak klasör ID'li) -> ürün bazlı nötr ad
  const images = await db.productImage.findMany({
    orderBy: [{ productId: "asc" }, { sortOrder: "asc" }],
    include: { product: { select: { slug: true } } },
  });

  const renameMap = new Map<string, string>(); // eski url -> yeni url
  const usedNames = new Set<string>();
  let renamed = 0;

  for (const img of images) {
    if (renameMap.has(img.url)) continue;
    // Zaten temiz adlandırılmışsa (ürün slug'ı ile başlıyorsa) dokunma — idempotent
    if (path.basename(img.url).startsWith(img.product.slug)) continue;
    const oldFile = path.join(IMG_DIR, path.basename(img.url));
    if (!fs.existsSync(oldFile)) continue;

    // Yeni ad: ürün slug'ı + sıra (çakışırsa sayaç arttır)
    let base = `${img.product.slug}-${img.sortOrder + 1}`;
    let candidate = `${base}.webp`;
    let n = 1;
    while (usedNames.has(candidate) || fs.existsSync(path.join(IMG_DIR, candidate))) {
      n++;
      candidate = `${base}-${n}.webp`;
    }
    usedNames.add(candidate);

    fs.renameSync(oldFile, path.join(IMG_DIR, candidate));
    renameMap.set(img.url, `/images/products/${candidate}`);
    renamed++;
  }

  // Tüm ProductImage satırlarını yeni url'lerle güncelle
  let updatedRows = 0;
  for (const [oldUrl, newUrl] of renameMap) {
    const r = await db.productImage.updateMany({
      where: { url: oldUrl },
      data: { url: newUrl },
    });
    updatedRows += r.count;
  }
  console.log(`Görsel dosyası yeniden adlandırıldı: ${renamed}, güncellenen kayıt: ${updatedRows}`);

  console.log("Debrand tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
