import type { Metadata } from "next";
import { siteConfig } from "../../../site.config";

export const metadata: Metadata = { title: "İletişim" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-extrabold text-foreground">İletişim</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Telefon
          </p>
          <a href={siteConfig.phoneHref} className="text-lg font-bold text-accent">
            {siteConfig.phone}
          </a>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            WhatsApp
          </p>
          <a
            href={`https://wa.me/${siteConfig.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-bold text-success"
          >
            WhatsApp Destek Hattı
          </a>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            E-posta
          </p>
          <a href={`mailto:${siteConfig.email}`} className="text-sm font-bold text-foreground">
            {siteConfig.email}
          </a>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
            Adres
          </p>
          <p className="text-sm font-semibold text-foreground">{siteConfig.address}</p>
        </div>
      </div>
      <div className="mt-6 rounded-xl border border-border bg-surface p-5 text-sm text-muted">
        <p className="font-bold text-foreground">{siteConfig.legalName}</p>
        <p className="mt-1">
          Toptan alımlar ve özel fiyat talepleri için{" "}
          <a href="/fiyat-teklifi" className="font-semibold text-accent underline">
            fiyat teklifi formunu
          </a>{" "}
          kullanabilirsiniz.
        </p>
      </div>
    </div>
  );
}
