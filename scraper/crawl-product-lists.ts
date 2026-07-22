/**
 * Aşama 2: Her alt kategori sayfasını (sayfalama dahil) gezer, ürün linklerini toplar.
 * Çıktı: output/product-urls.json  →  [{ slug, categorySlug }]
 */
import * as cheerio from "cheerio";
import { fetchHtml, readJson, writeJson, BASE } from "./lib";
import type { CrawledCategory } from "./crawl-categories";

interface ProductRef {
  slug: string;
  categorySlug: string;
}

function productSlug(href: string): string | null {
  const m = /\/urun\/([^/?#]+)/.exec(href);
  return m ? m[1] : null;
}

async function crawlCategory(catSlug: string): Promise<string[]> {
  const found = new Set<string>();
  let page = 1;
  let maxPage = 1;

  while (page <= maxPage && page <= 30) {
    const url =
      page === 1
        ? `${BASE}/kategori/${catSlug}`
        : `${BASE}/kategori/${catSlug}?tp=${page}`;
    let html: string;
    try {
      html = await fetchHtml(url);
    } catch (e) {
      console.warn(`  ! kategori alinamadi: ${catSlug} sayfa ${page}: ${e}`);
      break;
    }
    const $ = cheerio.load(html);

    // Ürün kartları
    $("#showcase-container .showcase-title a").each((_, a) => {
      const slug = productSlug($(a).attr("href") ?? "");
      if (slug) found.add(slug);
    });

    // Sayfalama: en yüksek tp değerini bul
    $(".paginate a").each((_, a) => {
      const href = $(a).attr("href") ?? "";
      const m = /[?&]tp=(\d+)/.exec(href);
      if (m) maxPage = Math.max(maxPage, parseInt(m[1], 10));
    });

    page++;
  }
  return [...found];
}

async function main() {
  const cats = readJson<CrawledCategory[]>("categories.json");

  // Yapraklar: alt kategoriler + çocuğu olmayan ana kategoriler
  const leaves: string[] = [];
  for (const c of cats) {
    if (c.children.length === 0) leaves.push(c.slug);
    for (const ch of c.children) leaves.push(ch.slug);
  }

  console.log(`${leaves.length} yaprak kategori taranacak...`);
  const refs: ProductRef[] = [];
  const seen = new Set<string>();
  let done = 0;

  for (const slug of leaves) {
    const products = await crawlCategory(slug);
    for (const p of products) {
      if (!seen.has(p)) {
        seen.add(p);
        refs.push({ slug: p, categorySlug: slug });
      }
    }
    done++;
    if (done % 10 === 0 || done === leaves.length) {
      console.log(`  ${done}/${leaves.length} kategori — toplam ${refs.length} ürün`);
      writeJson("product-urls.json", refs); // ara kayıt
    }
  }

  writeJson("product-urls.json", refs);
  console.log(`Bitti: ${refs.length} benzersiz ürün.`);
}

main();
