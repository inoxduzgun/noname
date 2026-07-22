import { db } from "@/lib/db";
import { siteConfig } from "../../site.config";

export { formatPrice } from "@/lib/format";

/** Müşteriye gösterilen stok (gerçek stok * güvenlik payı) */
export function displayStock(realStock: number): number {
  return Math.floor(realStock * siteConfig.stockSafetyRatio);
}

/** Mega menü için kategori ağacı (sadece aktifler, görselleriyle) */
export async function getCategoryTree() {
  const cats = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, parentId: true, image: true },
  });
  const roots = cats.filter((c) => c.parentId == null);
  return roots.map((r) => ({
    name: r.name,
    slug: r.slug,
    image: r.image,
    children: cats
      .filter((c) => c.parentId === r.id)
      .map((c) => ({ name: c.name, slug: c.slug, image: c.image })),
  }));
}

export type SortKey =
  | "onerilen"
  | "fiyat-artan"
  | "fiyat-azalan"
  | "yeni";

export const PAGE_SIZE = 24;

/** Kategori sayfası verisi: kategori + alt kategoriler + ürünler */
export async function getCategoryPageData(opts: {
  slug: string;
  page: number;
  sort: SortKey;
  onlyInStock: boolean;
  pageSize?: number;
}) {
  const pageSize = opts.pageSize ?? PAGE_SIZE;
  const category = await db.category.findUnique({
    where: { slug: opts.slug },
    include: {
      parent: { select: { name: true, slug: true } },
      children: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: { name: true, slug: true },
      },
    },
  });
  if (!category || !category.isActive) return null;

  // Bu kategori ve tüm alt kategorilerindeki ürünler
  const childIds = (
    await db.category.findMany({
      where: { parentId: category.id },
      select: { id: true },
    })
  ).map((c) => c.id);
  const catIds = [category.id, ...childIds];

  const where = {
    categoryId: { in: catIds },
    isActive: true,
    ...(opts.onlyInStock ? { variants: { some: { stock: { gt: 0 } } } } : {}),
  };

  const orderBy =
    opts.sort === "yeni"
      ? [{ createdAt: "desc" as const }]
      : [{ name: "asc" as const }];

  const [total, products] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy,
      skip: (opts.page - 1) * pageSize,
      take: pageSize,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        variants: {
          where: { isActive: true },
          select: { price: true, stock: true },
        },
      },
    }),
  ]);

  // Kart verisi: min fiyat + stok durumu
  let cards = products.map((p) => {
    const prices = p.variants
      .map((v) => v.price)
      .filter((x): x is number => x != null && x > 0);
    const minPrice = prices.length ? Math.min(...prices) : null;
    const inStock = p.variants.some((v) => displayStock(v.stock) > 0);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      minPrice,
      inStock,
    };
  });

  // Fiyat sıralaması (fiyatsızlar sona)
  if (opts.sort === "fiyat-artan" || opts.sort === "fiyat-azalan") {
    cards = cards.sort((a, b) => {
      if (a.minPrice == null && b.minPrice == null) return 0;
      if (a.minPrice == null) return 1;
      if (b.minPrice == null) return -1;
      return opts.sort === "fiyat-artan"
        ? a.minPrice - b.minPrice
        : b.minPrice - a.minPrice;
    });
  }

  return { category, cards, total };
}

/** Ürün detay verisi */
export async function getProduct(slug: string) {
  const product = await db.product.findUnique({
    where: { slug },
    include: {
      category: {
        include: { parent: { select: { name: true, slug: true } } },
      },
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: [{ lengthMm: "asc" }, { sizeLabel: "asc" }],
      },
    },
  });
  if (!product || !product.isActive) return null;
  return product;
}

/** Benzer ürünler: aynı kategoriden diğer ürünler */
export async function getSimilarProducts(categoryId: number, excludeId: number) {
  const products = await db.product.findMany({
    where: { categoryId, isActive: true, id: { not: excludeId } },
    take: 10,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: { where: { isActive: true }, select: { price: true, stock: true } },
    },
  });
  return products.map((p) => {
    const prices = p.variants
      .map((v) => v.price)
      .filter((x): x is number => x != null && x > 0);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      minPrice: prices.length ? Math.min(...prices) : null,
      inStock: p.variants.some((v) => displayStock(v.stock) > 0),
    };
  });
}

/** Ana sayfa vitrinleri */
export async function getShowcase() {
  const common = {
    include: {
      images: { orderBy: { sortOrder: "asc" as const }, take: 1 },
      variants: {
        where: { isActive: true },
        select: { price: true, stock: true },
      },
    },
    take: 10,
  };
  const [featured, fresh, popular] = await Promise.all([
    db.product.findMany({ where: { isFeatured: true, isActive: true }, ...common }),
    db.product.findMany({ where: { isNew: true, isActive: true }, ...common }),
    db.product.findMany({ where: { isPopular: true, isActive: true }, ...common }),
  ]);
  const toCard = (p: (typeof featured)[number]) => {
    const prices = p.variants
      .map((v) => v.price)
      .filter((x): x is number => x != null && x > 0);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      minPrice: prices.length ? Math.min(...prices) : null,
      inStock: p.variants.some((v) => displayStock(v.stock) > 0),
    };
  };
  return {
    featured: featured.map(toCard),
    fresh: fresh.map(toCard),
    popular: popular.map(toCard),
  };
}

export type ProductCardData = {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  minPrice: number | null;
  inStock: boolean;
};
