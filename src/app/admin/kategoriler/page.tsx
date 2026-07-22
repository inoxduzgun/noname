import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Kategoriler" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const cats = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true, children: true } } },
  });
  const roots = cats.filter((c) => c.parentId == null);

  return (
    <div>
      <h2 className="mb-4 text-base font-bold text-foreground">
        Kategoriler <span className="text-muted">({cats.length})</span>
      </h2>
      <div className="space-y-3">
        {roots.map((root) => (
          <details key={root.id} className="rounded-xl border border-border bg-card">
            <summary className="flex cursor-pointer items-center justify-between p-4">
              <span className="text-sm font-bold text-foreground">{root.name}</span>
              <span className="text-xs text-muted">
                {root._count.children} alt kategori · {root._count.products} ürün
              </span>
            </summary>
            <ul className="border-t border-border px-4 py-2">
              {cats
                .filter((c) => c.parentId === root.id)
                .map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between border-b border-border py-2 text-xs last:border-0"
                  >
                    <Link
                      href={`/kategori/${c.slug}`}
                      className="text-muted hover:text-accent"
                    >
                      {c.name}
                    </Link>
                    <span className="text-muted">{c._count.products} ürün</span>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
