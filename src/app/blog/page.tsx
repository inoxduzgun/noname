import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

export default async function BlogListPage() {
  const posts = await db.blogPost.findMany({
    where: { publishedAt: { not: null } },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-extrabold text-foreground">Blog</h1>
      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          Henüz blog yazısı yayınlanmadı.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent"
            >
              <h2 className="text-base font-bold text-foreground">{p.title}</h2>
              {p.excerpt && <p className="mt-1 text-sm text-muted">{p.excerpt}</p>}
              <p className="mt-2 text-xs text-muted">
                {p.publishedAt?.toLocaleDateString("tr-TR")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
