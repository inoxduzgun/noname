/**
 * Demo (statik) sürüm için tarayıcı içi arama indeksi üretir:
 * DB -> public/search-index.json
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { PrismaClient } from "@prisma/client";
import { normalizeForIndex } from "../src/lib/search/normalize";

const db = new PrismaClient();

async function main() {
  const products = await db.product.findMany({
    where: { isActive: true },
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: {
        where: { isActive: true },
        select: { price: true, sizeLabel: true },
      },
    },
  });

  const docs = products.map((p) => {
    const prices = p.variants
      .map((v) => v.price)
      .filter((x): x is number => x != null && x > 0);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.baseSku ?? "",
      category: p.category.name,
      image: p.images[0]?.url ?? null,
      minPrice: prices.length ? Math.min(...prices) : null,
      searchText: normalizeForIndex(
        [
          p.name,
          p.searchText,
          p.category.name,
          p.variants.map((v) => v.sizeLabel).join(" "),
          p.dinCode ?? "",
          p.material ?? "",
        ].join(" ")
      ),
    };
  });

  const out = path.join(__dirname, "..", "public", "search-index.json");
  fs.writeFileSync(out, JSON.stringify(docs), "utf-8");
  console.log(`search-index.json: ${docs.length} ürün, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}

main().finally(() => db.$disconnect());
