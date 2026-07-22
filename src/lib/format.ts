/** Client ve server tarafında ortak biçimlendirme yardımcıları */

export function formatPrice(price: number | null | undefined): string {
  if (price == null || price <= 0) return "Fiyat Sorunuz";
  return (
    new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price) + " TL"
  );
}
