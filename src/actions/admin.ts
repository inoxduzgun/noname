"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { refreshSearchIndex } from "@/lib/search";

export interface AdminResult {
  ok: boolean;
  message: string;
}

async function requireAdmin(): Promise<boolean> {
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

/** Varyant fiyat/stok satır içi güncelleme */
export async function updateVariant(
  variantId: number,
  data: { price?: number | null; stock?: number; packQty?: number | null; boxQty?: number | null; minOrderQty?: number; isActive?: boolean }
): Promise<AdminResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };

  if (data.price != null && (data.price < 0 || !Number.isFinite(data.price))) {
    return { ok: false, message: "Geçersiz fiyat." };
  }
  if (data.stock != null && (data.stock < 0 || !Number.isInteger(data.stock))) {
    return { ok: false, message: "Geçersiz stok." };
  }

  await db.productVariant.update({ where: { id: variantId }, data });
  refreshSearchIndex();
  revalidatePath("/admin/urunler");
  return { ok: true, message: "Kaydedildi." };
}

/** Ürün alanlarını güncelle */
export async function updateProduct(
  productId: number,
  data: {
    name?: string;
    isActive?: boolean;
    isFeatured?: boolean;
    isNew?: boolean;
    isPopular?: boolean;
    descriptionHtml?: string;
    metaTitle?: string | null;
    metaDescription?: string | null;
  }
): Promise<AdminResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };
  await db.product.update({ where: { id: productId }, data });
  refreshSearchIndex();
  revalidatePath("/admin/urunler");
  return { ok: true, message: "Ürün güncellendi." };
}

/** Sipariş durumu / kargo bilgisi güncelle */
export async function updateOrder(
  orderId: number,
  data: { status?: string; trackingNumber?: string | null; carrier?: string | null }
): Promise<AdminResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };
  await db.order.update({ where: { id: orderId }, data });
  revalidatePath("/admin/siparisler");
  return { ok: true, message: "Sipariş güncellendi." };
}

/** Teklif talebi durumu */
export async function updateQuoteStatus(id: number, status: string): Promise<AdminResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };
  await db.quoteRequest.update({ where: { id }, data: { status } });
  revalidatePath("/admin/teklifler");
  return { ok: true, message: "Güncellendi." };
}

/** Havale bildirimi durumu */
export async function updateNoticeStatus(id: number, status: string): Promise<AdminResult> {
  if (!(await requireAdmin())) return { ok: false, message: "Yetkisiz." };
  await db.bankTransferNotice.update({ where: { id }, data: { status } });
  revalidatePath("/admin/havale-bildirimleri");
  return { ok: true, message: "Güncellendi." };
}
