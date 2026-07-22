/**
 * M1 örnek seed: 2 ana kategori, 2 alt kategori, 3 ürün + varyantlar.
 * M2'de scraper çıktısından (scraper/output/*.json) gerçek katalog yüklenecek;
 * bu dosya o zaman JSON okuyacak şekilde genişletilecek.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // Ana kategoriler
  const civata = await db.category.upsert({
    where: { slug: "paslanmaz-civatalar" },
    update: {},
    create: { name: "PASLANMAZ CİVATA", slug: "paslanmaz-civatalar", sortOrder: 0 },
  });
  const somun = await db.category.upsert({
    where: { slug: "paslanmaz-somunlar" },
    update: {},
    create: { name: "PASLANMAZ SOMUN", slug: "paslanmaz-somunlar", sortOrder: 2 },
  });

  // Alt kategoriler
  const din933 = await db.category.upsert({
    where: { slug: "din-933-paslanmaz-alti-kose-tam-dis-civata" },
    update: {},
    create: {
      name: "DIN 933 PASLANMAZ ALTI KÖŞE TAM DİŞ CİVATA",
      slug: "din-933-paslanmaz-alti-kose-tam-dis-civata",
      parentId: civata.id,
    },
  });
  const din934 = await db.category.upsert({
    where: { slug: "din-934-paslanmaz-somun" },
    update: {},
    create: {
      name: "DIN 934 PASLANMAZ SOMUN",
      slug: "din-934-paslanmaz-somun",
      parentId: somun.id,
    },
  });

  // Örnek ürünler
  const sizes = [10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100];

  async function makeProduct(opts: {
    name: string;
    slug: string;
    baseSku: string;
    categoryId: number;
    dinCode: string;
    material: string;
    diameter: string;
    withLengths: boolean;
    flags?: { isFeatured?: boolean; isNew?: boolean; isPopular?: boolean };
  }) {
    const p = await db.product.upsert({
      where: { slug: opts.slug },
      update: {},
      create: {
        name: opts.name,
        slug: opts.slug,
        baseSku: opts.baseSku,
        categoryId: opts.categoryId,
        dinCode: opts.dinCode,
        material: opts.material,
        diameter: opts.diameter,
        descriptionHtml: `<p>${opts.name} — ${opts.material} kalite paslanmaz çelik. DIN ${opts.dinCode} standardına uygundur.</p>`,
        searchText: "",
        ...opts.flags,
      },
    });
    const d = opts.diameter.replace("M", "");
    const labels = opts.withLengths ? sizes.map((L) => `${d}X${L}`) : [opts.diameter];
    let i = 0;
    for (const label of labels) {
      i++;
      await db.productVariant.upsert({
        where: { sku: `${opts.baseSku}-${label}` },
        update: {},
        create: {
          productId: p.id,
          sku: `${opts.baseSku}-${label}`,
          sizeLabel: label,
          lengthMm: opts.withLengths ? sizes[i - 1] : null,
          price: i % 4 === 0 ? null : Math.round((3 + i * 1.7) * 100) / 100, // bazıları fiyatsız kalsın (test)
          stock: i % 3 === 0 ? 0 : 500 + i * 10,
          packQty: 100,
          boxQty: 1000,
          minOrderQty: 1,
        },
      });
    }
    return p;
  }

  await makeProduct({
    name: "M6 DIN 933 A2 ALTI KÖŞE TAM DİŞ CİVATA",
    slug: "m6-din-933-a2-alti-kose-tam-dis",
    baseSku: "INK-933-A2-M6",
    categoryId: din933.id,
    dinCode: "933",
    material: "A2",
    diameter: "M6",
    withLengths: true,
    flags: { isFeatured: true, isPopular: true },
  });
  await makeProduct({
    name: "M8 DIN 933 A2 ALTI KÖŞE TAM DİŞ CİVATA",
    slug: "m8-din-933-a2-alti-kose-tam-dis",
    baseSku: "INK-933-A2-M8",
    categoryId: din933.id,
    dinCode: "933",
    material: "A2",
    diameter: "M8",
    withLengths: true,
    flags: { isNew: true },
  });
  await makeProduct({
    name: "M6 DIN 934 A2 PASLANMAZ SOMUN",
    slug: "m6-din-934-a2-paslanmaz-somun",
    baseSku: "INK-934-A2-M6",
    categoryId: din934.id,
    dinCode: "934",
    material: "A2",
    diameter: "M6",
    withLengths: false,
    flags: { isFeatured: true },
  });

  console.log("Seed tamamlandı.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
