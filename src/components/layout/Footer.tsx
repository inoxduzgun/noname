import Link from "next/link";
import { siteConfig } from "../../../site.config";

const cols: { title: string; links: { label: string; href: string }[] }[] = [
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
    title: "İLETİŞİM",
    links: [
      { label: "İletişim Bilgileri", href: "/iletisim" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-border bg-surface">
      {/* Kolonlar */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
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
        © {new Date().getFullYear()} {siteConfig.name} — Tüm hakları saklıdır. Bu site bir
        tanıtım sürümüdür.
      </div>
    </footer>
  );
}
