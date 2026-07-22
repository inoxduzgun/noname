"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getOrCreateCart, ensureCartCookie } from "@/lib/cart";
import { displayStock } from "@/lib/catalog";

export interface CartActionResult {
  ok: boolean;
  message: string;
}

export async function addToCart(
  variantId: number,
  qty: number
): Promise<CartActionResult> {
  if (!Number.isFinite(variantId) || !Number.isFinite(qty) || qty < 1) {
    return { ok: false, message: "Geçersiz istek." };
  }

  const variant = await db.productVariant.findUnique({
    where: { id: variantId },
    include: { product: { select: { isActive: true } } },
  });
  if (!variant || !variant.isActive || !variant.product.isActive) {
    return { ok: false, message: "Ürün bulunamadı." };
  }
  if (variant.price == null || variant.price <= 0) {
    return { ok: false, message: "Bu ürün için fiyat teklifi almanız gerekmektedir." };
  }
  if (displayStock(variant.stock) < qty) {
    return { ok: false, message: "Yeterli stok bulunmuyor." };
  }
  if (qty < variant.minOrderQty) {
    return { ok: false, message: `Minimum sipariş adedi: ${variant.minOrderQty}` };
  }

  const cart = await getOrCreateCart();
  await ensureCartCookie(cart.id);

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId } },
    update: { qty: { increment: qty } },
    create: { cartId: cart.id, variantId, qty },
  });

  revalidatePath("/sepet");
  return { ok: true, message: "Ürün sepete eklendi." };
}

export async function updateCartItem(
  itemId: number,
  qty: number
): Promise<CartActionResult> {
  const cart = await getOrCreateCart();
  const item = await db.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.cartId !== cart.id) {
    return { ok: false, message: "Sepet öğesi bulunamadı." };
  }
  if (qty < 1) {
    await db.cartItem.delete({ where: { id: itemId } });
  } else {
    await db.cartItem.update({ where: { id: itemId }, data: { qty } });
  }
  revalidatePath("/sepet");
  return { ok: true, message: "Sepet güncellendi." };
}

export async function removeCartItem(itemId: number): Promise<CartActionResult> {
  const cart = await getOrCreateCart();
  const item = await db.cartItem.findUnique({ where: { id: itemId } });
  if (!item || item.cartId !== cart.id) {
    return { ok: false, message: "Sepet öğesi bulunamadı." };
  }
  await db.cartItem.delete({ where: { id: itemId } });
  revalidatePath("/sepet");
  return { ok: true, message: "Ürün sepetten çıkarıldı." };
}
