import type { Metadata } from "next";
import { siteConfig } from "../../../site.config";

export const metadata: Metadata = { title: "Hakkımızda" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-extrabold text-foreground">Hakkımızda</h1>
      <div className="space-y-4 text-sm leading-relaxed text-muted">
        <p>
          <strong className="text-foreground">{siteConfig.name}</strong>, paslanmaz
          bağlantı elemanları alanında faaliyet gösteren, perakende ve toptan satış
          yapan bir tedarik firmasıdır. Cıvata, vida, somun, pul, rondela, saplama ve
          diğer bağlantı elemanlarında DIN ve ISO standartlarına uygun, A2 (304) ve A4
          (316) kalite geniş bir ürün yelpazesi sunuyoruz.
        </p>
        <p>
          Amacımız; müşterilerimizin aradıkları ürüne saniyeler içinde ulaşabildiği,
          stoktan aynı gün kargo ile Türkiye&apos;nin her noktasına hızlı teslimat
          yapılan, güvenilir bir tedarik deneyimi sunmaktır.
        </p>
        <p>
          Denizcilikten gıda sanayine, inşaattan makine imalatına kadar birçok sektöre
          paslanmaz bağlantı elemanı tedarik ediyor; toplu alımlarda firmalara özel
          fiyat teklifleri sunuyoruz.
        </p>
        <p className="rounded-xl border border-border bg-surface p-4 font-semibold text-foreground">
          {siteConfig.slogan}
        </p>
      </div>
    </div>
  );
}
