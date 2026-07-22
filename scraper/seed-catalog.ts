/**
 * Aşama 5: Scraper çıktılarını (output/*.json) veritabanına yükler.
 * - Kategori ağacı (ana + alt)
 * - Ürünler + boyut varyantları (fiyat = null, stok = 0 → admin/Excel ile doldurulacak)
 * - Görsel yolları (image-map.json)
 * Tekrar çalıştırılabilir (upsert).
 */
import { PrismaClient } from "@prisma/client";
import { readJson } from "./lib";
import type { CrawledCategory } from "./crawl-categories";
import type { CrawledProduct } from "./crawl-products";

const db = new PrismaClient();

function extractDin(name: string): string | null {
  const m = /DIN\s*(\d+(?:\.\d+)?)/i.exec(name);
  return m ? m[1] : null;
}
function extractIso(name: string): string | null {
  const m = /ISO\s*(\d+(?:-\d+)?)/i.exec(name);
  return m ? `ISO ${m[1]}` : null;
}
function extractMaterial(name: string): string | null {
  if (/\bA4\b/i.test(name)) return "A4";
  if (/\bA2\b/i.test(name)) return "A2";
  if (/T[İI]TANYUM/i.test(name)) return "Titanyum";
  return null;
}
function extractDiameter(name: string): string | null {
  const m = /\bM(\d+(?:[.,]\d+)?)\b/i.exec(name);
  return m ? `M${m[1]}` : null;
}
function lengthFromLabel(label: string): number | null {
  const m = /^[\d.,]+X(\d+(?:[.,]\d+)?)$/i.exec(label.trim());
  return m ? Math.round(parseFloat(m[1].replace(",", "."))) : null;
}

async function main() {
  const cats = readJson<CrawledCategory[]>("categories.json");
  const products = readJson<CrawledProduct[]>("products.json");
  let imageMap: Record<string, string[]> = {};
  try {
    imageMap = readJson<Record<string, string[]>>("image-map.json");
  } catch {
    console.warn("image-map.json yok — görseller atlanacak.");
  }

  // 1) Kategoriler
  const catIdBySlug = new Map<string, number>();
  let sort = 0;
  for (const c of cats) {
    const root = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: sort },
      create: { name: c.name, slug: c.slug, sortOrder: sort },
    });
    catIdBySlug.set(c.slug, root.id);
    sort++;
    let csort = 0;
    for (const ch of c.children) {
      const sub = await db.category.upsert({
        where: { slug: ch.slug },
        update: { name: ch.name, parentId: root.id, sortOrder: csort },
        create: { name: ch.name, slug: ch.slug, parentId: root.id, sortOrder: csort },
      });
      catIdBySlug.set(ch.slug, sub.id);
      csort++;
    }
  }
  console.log(`Kategoriler yüklendi: ${catIdBySlug.size}`);

  // 2) Ürünler
  let created = 0;
  let skipped = 0;
  for (const p of products) {
    const categoryId = catIdBySlug.get(p.categorySlug);
    if (!categoryId) {
      skipped++;
      continue;
    }
    const baseSku = p.stockCode ?? `SKU-${p.slug.slice(0, 40)}`;

    const searchText = [
      p.name,
      p.subCategoryName ?? "",
      baseSku,
      p.variants.join(" "),
    ].join(" ");

    const prod = await db.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        categoryId,
        dinCode: extractDin(p.name),
        isoCode: extractIso(p.name),
        material: extractMaterial(p.name),
        diameter: extractDiameter(p.name),
        descriptionHtml: p.descriptionHtml,
        searchText,
      },
      create: {
        name: p.name,
        slug: p.slug,
        baseSku,
        categoryId,
        dinCode: extractDin(p.name),
        isoCode: extractIso(p.name),
        material: extractMaterial(p.name),
        diameter: extractDiameter(p.name),
        descriptionHtml: p.descriptionHtml,
        searchText,
      },
    });

    // Varyantlar (fiyat null, stok 0 — kullanıcı dolduracak)
    const labels = p.variants.length > 0 ? p.variants : ["STD"];
    for (const label of labels) {
      const sku = `${baseSku}-${label}`.replace(/\s+/g, "");
      // Aynı ürün + boyut varsa (örnek seed'den kalmış olabilir) sku'yu güncelle
      await db.productVariant.upsert({
        where: { productId_sizeLabel: { productId: prod.id, sizeLabel: label } },
        update: { sku, lengthMm: lengthFromLabel(label) },
        create: {
          productId: prod.id,
          sku,
          sizeLabel: label,
          lengthMm: lengthFromLabel(label),
          price: null,
          stock: 0,
        },
      });
    }

    // Görseller
    const imgs = imageMap[p.slug] ?? [];
    if (imgs.length) {
      await db.productImage.deleteMany({ where: { productId: prod.id } });
      for (let i = 0; i < imgs.length; i++) {
        await db.productImage.create({
          data: { productId: prod.id, url: imgs[i], alt: p.name, sortOrder: i },
        });
      }
    }

    created++;
    if (created % 100 === 0) console.log(`  ${created}/${products.length} ürün...`);
  }

  // 3) Vitrin bayrakları: her ana kategoriden birkaç ürünü vitrine koy
  const some = await db.product.findMany({ take: 10, orderBy: { id: "asc" } });
  for (const s of some.slice(0, 10)) {
    await db.product.update({ where: { id: s.id }, data: { isFeatured: true } });
  }
  const fresh = await db.product.findMany({ take: 10, orderBy: { id: "desc" } });
  for (const s of fresh) {
    await db.product.update({ where: { id: s.id }, data: { isNew: true } });
  }

  console.log(`Bitti: ${created} ürün yüklendi, ${skipped} atlandı.`);
  const counts = {
    kategori: await db.category.count(),
    urun: await db.product.count(),
    varyant: await db.productVariant.count(),
    gorsel: await db.productImage.count(),
  };
  console.log("Sayılar:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
