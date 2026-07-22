/**
 * Alt kategori görsellerini indirir (categories.json'daki URL'lerden),
 * WebP'ye çevirir ve Category.image alanına yazar.
 * Dosya adları yeni (temizlenmiş) kategori slug'larıdır.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import sharp from "sharp";
import { PrismaClient } from "@prisma/client";
import { readJson, writeJson } from "./lib";
import type { CrawledCategory } from "./crawl-categories";
import { siteConfig } from "../site.config";

const db = new PrismaClient();
const IMG_DIR = path.join(__dirname, "..", "public", "images", "categories");
fs.mkdirSync(IMG_DIR, { recursive: true });

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** debrand.ts ile aynı slug dönüşümü (JSON'daki eski slug -> DB'deki yeni slug) */
function cleanSlug(slug: string): string {
  const prefix = siteConfig.catalogCodePrefix.toLowerCase();
  return slug
    .replace(/^krm-/, `${prefix}-`)
    .replace(/-krm-/g, `-${prefix}-`)
    .replace(/whtworth/g, "whitworth")
    .replace(/paslnamaz/g, "paslanmaz")
    .replace(/kromar/g, "");
}

async function download(url: string, outPath: string): Promise<boolean> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await sleep(300 + Math.random() * 300);
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await sharp(buf)
        .resize(300, 300, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(outPath);
      return true;
    } catch (e) {
      if (attempt === 3) {
        console.warn(`  ! indirilemedi: ${url} (${e})`);
        return false;
      }
      await sleep(1000 * attempt);
    }
  }
  return false;
}

async function main() {
  const cats = readJson<CrawledCategory[]>("categories.json");
  const map: Record<string, string> = {}; // yeni slug -> yerel yol
  let ok = 0;
  let skip = 0;

  for (const root of cats) {
    for (const ch of root.children) {
      if (!ch.image) continue;
      const newSlug = cleanSlug(ch.slug);
      const fileName = `${newSlug}.webp`;
      const outPath = path.join(IMG_DIR, fileName);
      const publicPath = `/images/categories/${fileName}`;

      if (!fs.existsSync(outPath)) {
        const success = await download(ch.image, outPath);
        if (!success) {
          skip++;
          continue;
        }
      }
      map[newSlug] = publicPath;
      ok++;
      if (ok % 25 === 0) console.log(`  ${ok} kategori görseli hazır...`);
    }
  }

  writeJson("category-image-map.json", map);

  // DB'ye yaz
  let updated = 0;
  for (const [slug, image] of Object.entries(map)) {
    const r = await db.category.updateMany({ where: { slug }, data: { image } });
    updated += r.count;
  }

  console.log(`Bitti: ${ok} görsel indirildi/hazır, ${skip} atlandı, ${updated} kategori güncellendi.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
