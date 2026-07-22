# İnoksa — Paslanmaz Bağlantı Elemanları E-Ticaret Sitesi

Next.js 15 + Prisma (SQLite) + Tailwind CSS ile geliştirilmiş tam e-ticaret sitesi.

## Hızlı Başlangıç

```bash
npm install
npx prisma migrate dev     # veritabanını oluşturur
npm run dev                # http://localhost:3000
```

Yönetim paneli: `http://localhost:3000/admin`
Varsayılan yönetici: `admin@inoksa.local` / `admin123` → **İlk iş olarak şifreyi değiştirin!**
Yeni yönetici oluşturma: `npx tsx scraper/create-admin.ts <eposta> <sifre>`

## ⚠️ Önemli Uyarılar (yayına çıkmadan önce)

1. **Görseller ve açıklamalar**: `public/images/products/` altındaki ürün görselleri ve
   ürün açıklamaları kaynak siteden (kromarcivata.com.tr) alınmıştır ve **telif hakkı
   sahibine aittir**. Siteyi yayına almadan önce bunları kendi çektiğiniz/kullanım
   hakkına sahip olduğunuz görsellerle ve kendi metinlerinizle değiştirin.
2. **Marka bilgileri**: Firma adı belli olduğunda **sadece [site.config.ts](site.config.ts)**
   dosyasını düzenleyin — isim, telefon, adres, e-posta, IBAN, slogan hepsi oradadır.
3. **Hukuki metinler**: `Mesafeli Satış Sözleşmesi`, `KVKK` vb. sayfalar genel
   şablondur; hukuk danışmanınızla gözden geçirin.
4. **AUTH_SECRET**: `.env` dosyasındaki gizli anahtarı canlıya çıkarken değiştirin.
5. **Veritabanı**: SQLite lokal kullanım içindir; canlıda PostgreSQL'e geçin
   (prisma/schema.prisma → `provider = "postgresql"` + migrate).

## Fiyat ve Stok Girişi (ana iş akışı)

1. `/admin/excel` → **Excel İndir** — tüm varyantlar StokKodu ile listelenir.
2. `Fiyat` ve `Stok` kolonlarını doldurun.
3. Aynı sayfadan dosyayı geri yükleyin → önizlemeyi kontrol edin → **Uygula**.

Fiyatı girilmemiş ürünler sitede "Fiyat Sorunuz" olarak görünür ve sepete eklenemez
(teklif formuna yönlendirilir). Müşteriye gösterilen stok, gerçek stokun %85'idir
(site.config.ts → `stockSafetyRatio`).

## Scraper (katalog güncelleme)

```bash
npx tsx scraper/crawl-categories.ts     # kategori ağacı
npx tsx scraper/crawl-product-lists.ts  # ürün URL listesi
npx tsx scraper/crawl-products.ts       # ürün detayları
npx tsx scraper/download-images.ts      # görseller (WebP)
npx tsx scraper/seed-catalog.ts         # veritabanına yükle
npx tsx scraper/seed-pages.ts           # statik sayfalar
```

İndirilen HTML `scraper/cache/` klasörüne kaydedilir; tekrar çalıştırmada siteye
istek atılmaz. Temiz tarama için cache klasörünü silin.

## Özellikler

- **Akıllı arama**: DIN kodu, `M8x30` / `8x30` / `8*30` kalıpları, halk deyimleri
  (AKB, imbus, rondela...), yazım toleransı, canlı sonuç dropdown'ı
- **Açık/koyu tema** (koyu temada antrasit)
- Kategori sayfaları: sıralama, stok filtresi, sayfalama
- Ürün sayfası: boyut varyantı seçimi → fiyat/stok/kod canlı güncellenir
- Sepet (misafir + üye, girişte birleştirme), havale/EFT checkout
- Kart ödemesi altyapısı hazır, "Yakında" olarak pasif (`site.config.ts` →
  `features.cardPaymentEnabled`)
- Admin: ürün/varyant, sipariş (durum + kargo takip no), teklif talepleri,
  havale bildirimleri, müşteriler, Excel içe/dışa aktarma
- SEO: meta, JSON-LD (Product + Breadcrumb), sitemap.xml, robots.txt
