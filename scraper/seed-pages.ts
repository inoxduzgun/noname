/**
 * Statik sayfa şablonlarını yükler (özgün, genel şablon metinler).
 * NOT: Bu metinler hukuki şablon taslağıdır; yayına çıkmadan önce
 * firma bilgileriyle ve hukuk danışmanı kontrolüyle güncellenmelidir.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const pages = [
  {
    slug: "mesafeli-satis-sozlesmesi",
    title: "Mesafeli Satış Sözleşmesi",
    contentHtml: `
<h2>1. Taraflar</h2>
<p>İşbu sözleşme, satıcı sıfatıyla firmamız ile alıcı sıfatıyla sipariş veren müşteri arasında, aşağıda belirtilen hüküm ve şartlar çerçevesinde elektronik ortamda kurulmuştur.</p>
<h2>2. Konu</h2>
<p>İşbu sözleşmenin konusu, alıcının satıcıya ait internet sitesi üzerinden elektronik ortamda sipariş verdiği ürünlerin satışı ve teslimi ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerinin belirlenmesidir.</p>
<h2>3. Ürün ve Teslimat</h2>
<p>Sipariş edilen ürünlerin cinsi, miktarı ve satış bedeli sipariş özetinde belirtildiği gibidir. Ürünler, ödemenin onaylanmasını takiben anlaşmalı kargo firması aracılığıyla alıcının bildirdiği adrese teslim edilir.</p>
<h2>4. Cayma Hakkı</h2>
<p>Alıcı, ürünün tesliminden itibaren 14 (on dört) gün içinde herhangi bir gerekçe göstermeksizin cayma hakkını kullanabilir. Cayma hakkının kullanılması için bu süre içinde satıcıya yazılı bildirimde bulunulması şarttır.</p>
<h2>5. Uyuşmazlık</h2>
<p>İşbu sözleşmeden doğan uyuşmazlıklarda Tüketici Hakem Heyetleri ile Tüketici Mahkemeleri yetkilidir.</p>`,
  },
  {
    slug: "gizlilik-ve-guvenlik",
    title: "Gizlilik ve Güvenlik",
    contentHtml: `
<h2>Gizlilik</h2>
<p>Sitemize üye olurken veya sipariş verirken paylaştığınız kişisel bilgiler, yalnızca siparişlerinizin işlenmesi ve size daha iyi hizmet verilmesi amacıyla kullanılır; yasal zorunluluklar dışında üçüncü kişilerle paylaşılmaz.</p>
<h2>Güvenlik</h2>
<p>Sitemizde gerçekleştirilen işlemler SSL sertifikası ile şifrelenerek korunur. Ödeme bilgileriniz sistemlerimizde saklanmaz.</p>
<h2>Çerezler</h2>
<p>Sitemiz, alışveriş deneyiminizi iyileştirmek amacıyla çerezler kullanabilir. Tarayıcı ayarlarınızdan çerez tercihlerinizi yönetebilirsiniz.</p>`,
  },
  {
    slug: "iptal-iade-kosullari",
    title: "İptal ve İade Koşulları",
    contentHtml: `
<h2>Sipariş İptali</h2>
<p>Siparişiniz kargoya verilmeden önce müşteri hizmetlerimize ulaşarak iptal talebinde bulunabilirsiniz. Ödemesi alınmış ve iptal edilen siparişlerin bedeli, ödeme yönteminize bağlı olarak en geç 14 gün içinde iade edilir.</p>
<h2>İade Koşulları</h2>
<p>Ürünü teslim aldığınız tarihten itibaren 14 gün içinde, kullanılmamış ve yeniden satılabilir durumda olması şartıyla iade edebilirsiniz. İade kargo bedeli, ürün kusurlu değilse alıcıya aittir.</p>
<h2>Kusurlu Ürün</h2>
<p>Teslim edilen ürünün kusurlu, eksik veya siparişten farklı olması halinde tüm kargo ve değişim maliyetleri firmamıza aittir.</p>`,
  },
  {
    slug: "kisisel-veriler-politikasi",
    title: "Kişisel Verilerin Korunması (KVKK)",
    contentHtml: `
<h2>Veri Sorumlusu</h2>
<p>6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca kişisel verileriniz, veri sorumlusu sıfatıyla firmamız tarafından aşağıda açıklanan kapsamda işlenebilecektir.</p>
<h2>İşleme Amaçları</h2>
<p>Kişisel verileriniz; siparişlerin alınması ve teslimi, üyelik işlemlerinin yürütülmesi, yasal yükümlülüklerin yerine getirilmesi ve onay vermeniz halinde kampanya bilgilendirmeleri amacıyla işlenir.</p>
<h2>Haklarınız</h2>
<p>KVKK'nın 11. maddesi kapsamında; kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme haklarına sahipsiniz. Taleplerinizi iletişim sayfamızdaki kanallardan bize iletebilirsiniz.</p>`,
  },
];

async function main() {
  for (const p of pages) {
    await db.staticPage.upsert({
      where: { slug: p.slug },
      update: { title: p.title, contentHtml: p.contentHtml },
      create: p,
    });
  }
  console.log(`${pages.length} statik sayfa yüklendi.`);
}

main().finally(() => db.$disconnect());
