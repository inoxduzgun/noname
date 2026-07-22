export const ORDER_STATUS_LABELS: Record<string, string> = {
  AWAITING_PAYMENT: "Ödeme Bekleniyor",
  PAID: "Ödeme Alındı",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoya Verildi",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal Edildi",
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS);
