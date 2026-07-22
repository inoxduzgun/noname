/**
 * Aşama 3: Her ürün sayfasından detayları çeker.
 * Çıktı: output/products.json
 * Not: Fiyat bilgisi KAYDEDİLMEZ — fiyatları kullanıcı kendisi girecek.
 */
import * as cheerio from "cheerio";
import { fetchHtml, readJson, writeJson, BASE } from "./lib";

interface ProductRef {
  slug: string;
  categorySlug: string;
}

export interface CrawledProduct {
  slug: string;
  categorySlug: string;
  name: string;
  stockCode: string | null;
  variants: string[]; // boyut etiketleri: "6X10", ...
  images: string[]; // tam boy görsel URL'leri
  descriptionHtml: string | null;
  subCategoryName: string | null; // "DIN 933 A2 304 KALİTE" gibi etiket
}

function normalizeImgUrl(u: string | undefined): string | null {
  if (!u) return null;
  let url = u.trim();
  if (url.startsWith("//")) url = "https:" + url;
  if (!url.startsWith("http")) return null;
  if (url.includes("loader.gif")) return null;
  return url;
}

async function parseProduct(ref: ProductRef): Promise<CrawledProduct | null> {
  let html: string;
  try {
    html = await fetchHtml(`${BASE}/urun/${ref.slug}`);
  } catch (e) {
    console.warn(`  ! urun alinamadi: ${ref.slug}: ${e}`);
    return null;
  }
  const $ = cheerio.load(html);

  const name = $(".product-title h1").first().text().trim().replace(/\s+/g, " ");
  if (!name) return null;

  // Stok kodu
  let stockCode: string | null = null;
  $(".product-list-row").each((_, row) => {
    const title = $(row).find(".product-list-title").text().trim();
    if (title === "Stok Kodu") {
      stockCode = $(row).find(".product-list-content").text().trim() || null;
    }
  });

  // Alt kategori etiketi (ör. "DIN 933 A2 304 KALİTE")
  const subCategoryName =
    $(".product-categories .product-list-content a").first().text().trim() || null;

  // Varyantlar
  const variants: string[] = [];
  $(".variant-list [data-option-title]").each((_, el) => {
    const t = $(el).attr("data-option-title")?.trim();
    if (t && !variants.includes(t)) variants.push(t);
  });

  // Görseller: ana görsel + thumb'lar (tam boy data-image)
  const images: string[] = [];
  const primary = normalizeImgUrl($("#primary-image").attr("src"));
  if (primary) images.push(primary);
  $(".thumb-item a[data-image]").each((_, a) => {
    const u = normalizeImgUrl($(a).attr("data-image"));
    if (u && !images.includes(u)) images.push(u);
  });

  // Açıklama sekmesi (Ürün Bilgisi)
  let descriptionHtml: string | null = null;
  const desc = $('[data-tab-content="1"]').first();
  if (desc.length) {
    const inner = desc.html()?.trim();
    if (inner && inner.length > 10) descriptionHtml = inner;
  }

  return {
    slug: ref.slug,
    categorySlug: ref.categorySlug,
    name,
    stockCode,
    variants,
    images,
    descriptionHtml,
    subCategoryName,
  };
}

async function main() {
  const refs = readJson<ProductRef[]>("product-urls.json");
  console.log(`${refs.length} ürün taranacak...`);

  const products: CrawledProduct[] = [];
  let done = 0;
  for (const ref of refs) {
    const p = await parseProduct(ref);
    if (p) products.push(p);
    done++;
    if (done % 25 === 0 || done === refs.length) {
      console.log(`  ${done}/${refs.length} — ${products.length} başarılı`);
      writeJson("products.json", products); // ara kayıt
    }
  }

  writeJson("products.json", products);
  console.log(`Bitti: ${products.length} ürün kaydedildi.`);
}

main();
