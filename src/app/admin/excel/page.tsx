import type { Metadata } from "next";
import { db } from "@/lib/db";
import ImportWizard from "@/components/admin/ImportWizard";

export const metadata: Metadata = { title: "Excel İçe/Dışa Aktar" };
export const dynamic = "force-dynamic";

export default async function AdminExcelPage() {
  const logs = await db.importLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="space-y-6">
      {/* Dışa aktarma */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-2 text-base font-bold text-foreground">Dışa Aktar</h2>
        <p className="mb-4 text-sm text-muted">
          Tüm ürün varyantlarını Excel olarak indirin, fiyat ve stok kolonlarını
          doldurup aşağıdan geri yükleyin. Güncelleme{" "}
          <strong className="text-foreground">StokKodu</strong> kolonuna göre yapılır.
        </p>
        <a
          href="/api/admin/excel-export"
          className="inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-hover"
        >
          ⬇ Excel İndir (tüm ürünler)
        </a>
      </div>

      {/* İçe aktarma sihirbazı */}
      <ImportWizard />

      {/* Geçmiş */}
      {logs.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-3 text-base font-bold text-foreground">
            Son İçe Aktarmalar
          </h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="py-2">Tarih</th>
                <th className="py-2">Dosya</th>
                <th className="py-2">Toplam</th>
                <th className="py-2">Güncellenen</th>
                <th className="py-2">Hatalı</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0">
                  <td className="py-2 text-muted">
                    {l.createdAt.toLocaleString("tr-TR")}
                  </td>
                  <td className="py-2 font-semibold text-foreground">{l.fileName}</td>
                  <td className="py-2">{l.totalRows}</td>
                  <td className="py-2 text-success">{l.updated}</td>
                  <td className="py-2 text-danger">{l.failed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
