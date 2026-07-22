import Link from "next/link";
import { siteConfig } from "../../site.config";
import { navCategories } from "@/lib/nav-data";
import SearchBox from "@/components/layout/SearchBox";
import ProductCard from "@/components/product/ProductCard";
import { getShowcase } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const trustCards = [
  {
    title: "Aynı Gün Kargo",
    desc: "Stokta olan ürünlerde aynı gün kargo imkânı.",
    icon: "M13 2 3 14h7l-1 8 10-12h-7l1-8Z",
  },
  {
    title: "Geniş Ürün Yelpazesi",
    desc: "DIN ve ISO standartlarında binlerce ürün.",
    icon: "M4 7h16M4 12h16M4 17h10",
  },
  {
    title: "Rekabetçi Fiyatlar",
    desc: "Perakende ve toptan satışta uygun fiyat.",
    icon: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  },
  {
    title: "Güvenilir Tedarik",
    desc: "A2 / A4 kalite belgeli paslanmaz ürünler.",
    icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
  },
  {
    title: "Türkiye Geneli Teslimat",
    desc: "Türkiye'nin her noktasına hızlı gönderim.",
    icon: "M1 3h15v13H1zM16 8h4l3 3v5h-7V8ZM5.5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  },
];

export default async function Home() {
  const showcase = await getShowcase();
  const sections = [
    { title: "Vitrin Ürünleri", items: showcase.featured },
    { title: "Yeni Ürünler", items: showcase.fresh },
    { title: "Popüler Ürünler", items: showcase.popular },
  ].filter((s) => s.items.length > 0);

  return (
    <div>
      {/* Hero — ürün bulmaya odaklı */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center md:py-16">
          <h1 className="mx-auto max-w-3xl text-2xl font-extrabold tracking-tight text-foreground md:text-4xl">
            {siteConfig.slogan}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted md:text-base">
            {siteConfig.sloganSub}
          </p>
          <div className="mx-auto mt-6 max-w-2xl">
            <SearchBox />
          </div>

          {/* Öne çıkan kategoriler */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {navCategories.map((c) => (
              <Link
                key={c.slug}
                href={`/kategori/${c.slug}`}
                className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Güven kartları */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {trustCards.map((t) => (
            <div
              key={t.title}
              className="rounded-xl border border-border bg-card p-4 text-center shadow-sm"
            >
              <svg
                className="mx-auto mb-2 text-accent"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={t.icon} />
              </svg>
              <p className="text-sm font-bold text-foreground">{t.title}</p>
              <p className="mt-1 text-xs text-muted">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ürün vitrinleri */}
      <section className="mx-auto max-w-7xl px-4 pb-10">
        {sections.map((s) => (
          <div key={s.title} className="mb-8">
            <h2 className="mb-4 border-b border-border pb-2 text-lg font-bold text-foreground">
              {s.title}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {s.items.slice(0, 5).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
