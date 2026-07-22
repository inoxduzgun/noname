import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

const BASE_URL = process.env.SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, pages, posts] = await Promise.all([
    db.category.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.staticPage.findMany({ select: { slug: true, updatedAt: true } }),
    db.blogPost.findMany({
      where: { publishedAt: { not: null } },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const statics: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, priority: 1 },
    { url: `${BASE_URL}/hakkimizda` },
    { url: `${BASE_URL}/iletisim` },
    { url: `${BASE_URL}/fiyat-teklifi` },
    { url: `${BASE_URL}/blog` },
  ];

  return [
    ...statics,
    ...categories.map((c) => ({
      url: `${BASE_URL}/kategori/${c.slug}`,
      lastModified: c.updatedAt,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: `${BASE_URL}/urun/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.7,
    })),
    ...pages.map((p) => ({
      url: `${BASE_URL}/sayfa/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.3,
    })),
    ...posts.map((p) => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.5,
    })),
  ];
}
