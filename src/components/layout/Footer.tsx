import Link from "next/link";
import { siteConfig } from "../../../site.config";

const cols: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "ÜYELİK",
    links: [
      { label: "Yeni Üyelik", href: "/kayit" },
      { label: "Üye Girişi", href: "/giris" },
      { label: "İletişim Formu", href: "/iletisim" },
      { label: "Havale Bildirim Formu", href: "/havale-bildirim" },
      { label: "Kargo Takibi", href: "/kargo-takibi" },
    ],
  },
  {
    title: "SAYFALAR",
    links: [
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "Mesafeli Satış Sözleşmesi", href: "/sayfa/mesafeli-satis-sozlesmesi" },
      { label: "Gizlilik ve Güvenlik", href: "/sayfa/gizlilik-ve-guvenlik" },
      { label: "İptal İade Koşulları", href: "/sayfa/iptal-iade-kosullari" },
      { label: "Kişisel Veriler Politikası", href: "/sayfa/kisisel-veriler-politikasi" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "HESABIM",
    links: [
      { label: "Hesabım", href: "/hesap" },
      { label: "Sipariş Takip", href: "/hesap/siparisler" },
      { label: "Sepetiniz", href: "/sepet" },
      { label: "Fiyat Teklifi Al", href: "/fiyat-teklifi" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-border bg-surface">
      {/* E-bülten */}
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-6 md:flex-row md:justify-between">
          <div>
            <p className="font-semibold text-foreground">E-Bülten&apos;e Kayıt Olun</p>
            <p className="text-sm text-muted">
              Haber listemize kayıt olarak kampanyalardan haberdar olabilirsiniz.
            </p>
          </div>
          <form action="/api/newsletter" method="post" className="flex w-full max-w-md gap-2">
            <input
              type="email"
              name="email"
              required
              placeholder="E-posta adresiniz"
              className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Kayıt Ol
            </button>
          </form>
        </div>
      </div>

      {/* Kolonlar */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="mb-3 text-lg font-extrabold text-foreground">{siteConfig.name}</p>
          <p className="mb-2 text-sm text-muted">{siteConfig.legalName}</p>
          <p className="mb-3 text-sm text-muted">{siteConfig.address}</p>
          <a href={siteConfig.phoneHref} className="block text-sm font-semibold text-foreground hover:text-accent">
            {siteConfig.phone}
          </a>
          <a href={`mailto:${siteConfig.email}`} className="block text-sm text-muted hover:text-accent">
            {siteConfig.email}
          </a>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <p className="mb-3 text-sm font-bold tracking-wide text-foreground">{col.title}</p>
            <ul className="space-y-1.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition-colors hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} {siteConfig.name} — Tüm hakları saklıdır.
        Sitemizdeki tüm işlemler SSL ile şifrelenerek güvence altına alınır.
      </div>
    </footer>
  );
}
