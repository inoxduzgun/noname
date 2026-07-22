/**
 * Aşama 4: Ürün görsellerini indirir, sharp ile WebP'ye çevirir.
 * Çıktı: public/images/products/<urun-slug>-<n>.webp
 *        output/image-map.json  →  { "<urun-slug>": ["/images/products/x.webp", ...] }
 *
 * NOT: Bu görseller kaynak siteden alınmıştır; yayına çıkmadan önce
 * kullanım hakkı olan görsellerle değiştirilmelidir (bkz. README).
 */
import * as fs from "node:fs";
import * as path from "node:path";
import sharp from "sharp";
import { readJson, writeJson } from "./lib";
import type { CrawledProduct } from "./crawl-products";

const IMG_DIR = path.join(__dirname, "..", "public", "images", "products");
fs.mkdirSync(IMG_DIR, { recursive: true });

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

// Aynı kaynak görsel birden çok üründe kullanılıyor (ör. tüm DIN 933 çapları
// aynı fotoğraf). URL bazında tekilleştirip tekrar indirme yapmayalım.
const urlCache = new Map<string, string | null>(); // kaynak URL -> yerel yol

async function downloadOne(url: string, fileBase: string): Promise<string | null> {
  if (urlCache.has(url)) return urlCache.get(url) ?? null;

  const outName = `${fileBase}.webp`;
  const outPath = path.join(IMG_DIR, outName);
  const publicPath = `/images/products/${outName}`;

  if (fs.existsSync(outPath)) {
    urlCache.set(url, publicPath);
    return publicPath;
  }

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await sleep(300 + Math.random() * 300);
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await sharp(buf)
        .resize(900, 900, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(outPath);
      urlCache.set(url, publicPath);
      return publicPath;
    } catch (e) {
      if (attempt === 3) {
        console.warn(`  ! görsel indirilemedi: ${url} (${e})`);
        urlCache.set(url, null);
        return null;
      }
      await sleep(1000 * attempt);
    }
  }
  return null;
}

/** Kaynak URL'den tekil dosya adı üret (aynı görsel = aynı dosya) */
function fileBaseFromUrl(url: string): string {
  const clean = url.split("?")[0];
  const name = clean.split("/").slice(-2).join("-"); // "557/din-933-8.jpg" -> "557-din-933-8.jpg"
  return name.replace(/\.[a-z]+$/i, "").replace(/[^a-z0-9-]/gi, "-").toLowerCase();
}

async function main() {
  const products = readJson<CrawledProduct[]>("products.json");
  const map: Record<string, string[]> = {};

  let done = 0;
  for (const p of products) {
    const locals: string[] = [];
    for (const url of p.images.slice(0, 4)) {
      const local = await downloadOne(url, fileBaseFromUrl(url));
      if (local && !locals.includes(local)) locals.push(local);
    }
    map[p.slug] = locals;
    done++;
    if (done % 25 === 0 || done === products.length) {
      console.log(`  ${done}/${products.length} ürün görseli işlendi`);
      writeJson("image-map.json", map);
    }
  }

  writeJson("image-map.json", map);
  const totalFiles = new Set(Object.values(map).flat()).size;
  console.log(`Bitti: ${totalFiles} benzersiz görsel dosyası.`);
}

main();
