/**
 * TEK MARKA DOSYASI
 * Firma adı belli olduğunda SADECE bu dosyayı düzenleyin.
 * Site genelindeki tüm marka bilgileri (isim, logo, telefon, adres,
 * e-posta, IBAN, sloganlar) buradan okunur.
 */
export const siteConfig = {
  // Marka
  name: "İnoksa",
  legalName: "İnoksa Bağlantı Elemanları San. ve Tic. Ltd. Şti.",
  slogan: "Sağlam bağlantılar, güçlü iş ortaklıkları.",
  sloganSub:
    "Türkiye'nin her noktasına hızlı teslimat, kaliteli paslanmaz bağlantı elemanları ve güvenilir tedarik hizmeti.",
  logo: "/brand/logo.svg",
  logoDark: "/brand/logo-dark.svg",

  // İletişim
  phone: "0216 000 00 00",
  phoneHref: "tel:+902160000000",
  whatsapp: "905000000000", // uluslararası format, başında + olmadan
  email: "satis@inoksa.com.tr",
  address:
    "Örnek Sanayi Sitesi, Örnek Mah. Örnek Cad. No: 1/1 Tuzla / İSTANBUL",

  // Banka hesapları (havale/EFT)
  bankAccounts: [
    {
      bank: "Örnek Banka",
      holder: "İnoksa Bağlantı Elemanları San. ve Tic. Ltd. Şti.",
      iban: "TR00 0000 0000 0000 0000 0000 00",
    },
  ],

  // Katalog kod sistemi (marka belli olunca değiştirin; debrand scripti bunu kullanır)
  catalogCodePrefix: "INX", // ürün/kategori adlarındaki kod öneki: "INX 9005 ..."
  skuPrefix: "INX", // stok kodu öneki: "INX-00001"

  // Duyuru / kampanya
  announcement: "1.500 TL VE ÜZERİ ALIŞVERİŞİNİZDE ÜCRETSİZ KARGO!",
  freeShippingThreshold: 1500,

  // Kargo
  shippingFee: 150,
  sameDayShippingCutoff: "15:00",

  // Özellik bayrakları
  features: {
    cardPaymentEnabled: false, // iyzico/PayTR entegrasyonu yapılınca true
    reviewsEnabled: true,
    blogEnabled: true,
  },

  // Stok güvenlik payı: müşteriye gösterilen stok = gerçek stok * bu oran
  stockSafetyRatio: 0.85,

  // KDV oranı
  vatRate: 0.2,

  // SEO varsayılanları
  seo: {
    titleTemplate: "%s - İnoksa Paslanmaz Bağlantı Elemanları",
    defaultTitle: "İnoksa - Paslanmaz Civata, Vida, Somun ve Bağlantı Elemanları",
    defaultDescription:
      "Paslanmaz civata, vida, somun, pul ve bağlantı elemanlarında geniş stok, aynı gün kargo ve güvenilir tedarik. DIN ve ISO standartlarında A2/A4 kalite ürünler.",
  },

  // Sosyal medya (boş bırakılırsa gösterilmez)
  social: {
    instagram: "",
    facebook: "",
    twitter: "",
    youtube: "",
  },
} as const;

export type SiteConfig = typeof siteConfig;
