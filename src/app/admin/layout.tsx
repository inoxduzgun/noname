import Link from "next/link";

const nav = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/urunler", label: "Ürünler" },
  { href: "/admin/kategoriler", label: "Kategoriler" },
  { href: "/admin/siparisler", label: "Siparişler" },
  { href: "/admin/teklifler", label: "Teklif Talepleri" },
  { href: "/admin/havale-bildirimleri", label: "Havale Bildirimleri" },
  { href: "/admin/musteriler", label: "Müşteriler" },
  { href: "/admin/excel", label: "Excel İçe/Dışa Aktar" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-foreground">Yönetim Paneli</h1>
        <Link href="/" className="text-xs font-semibold text-accent hover:underline">
          ← Siteye dön
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <aside>
          <nav className="rounded-xl border border-border bg-card p-3">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-accent"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 lg:col-span-4">{children}</div>
      </div>
    </div>
  );
}
