import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await db.staticPage.findUnique({ where: { slug } });
  if (!page) return {};
  return {
    title: page.metaTitle ?? page.title,
    description: page.metaDescription ?? undefined,
  };
}

export default async function StaticPageView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await db.staticPage.findUnique({ where: { slug } });
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-extrabold text-foreground">{page.title}</h1>
      <div
        className="prose prose-sm max-w-none text-sm leading-relaxed text-muted [&_h2]:mt-6 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-foreground [&_p]:mb-3"
        dangerouslySetInnerHTML={{ __html: page.contentHtml }}
      />
    </div>
  );
}

/** DEMO: statik üretim */
export async function generateStaticParams() {
  const pages = await db.staticPage.findMany({ select: { slug: true } });
  return pages.map((p) => ({ slug: p.slug }));
}
