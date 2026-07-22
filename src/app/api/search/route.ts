import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const results = await searchProducts(q, 8);
  return NextResponse.json({
    results: results.map((r) => ({
      name: r.name,
      slug: r.slug,
      sku: r.sku,
      category: r.categoryName,
      image: r.image,
      minPrice: r.minPrice,
      inStock: r.inStock,
    })),
  });
}
