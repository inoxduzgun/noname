"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCartDetails } from "@/lib/cart";
import { displayStock } from "@/lib/catalog";
import { siteConfig } from "../../site.config";

const checkoutSchema = z.object({
  fullName: z.string().min(3, "Ad soyad girin."),
  email: z.string().email("Geçerli bir e-posta girin."),
  phone: z.string().min(10, "Geçerli bir telefon girin."),
  city: z.string().min(2, "İl girin."),
  district: z.string().optional().or(z.literal("")),
  shippingAddress: z.string().min(10, "Açık adres girin."),
  note: z.string().optional().or(z.literal("")),
});

export interface CheckoutResult {
  ok: boolean;
  message: string;
  orderNumber?: string;
}

async function nextOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await db.order.count();
  return `INK-${year}-${String(count + 1).padStart(5, "0")}`;
}

export async function createOrder(formData: FormData): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    district: formData.get("district"),
    shippingAddress: formData.get("shippingAddress"),
    note: formData.get("note"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  const { lines, subtotal, cart } = await getCartDetails();
  if (lines.length === 0) {
    return { ok: false, message: "Sepetiniz boş." };
  }

  // Fiyat ve stok kontrolü
  for (const l of lines) {
    if (l.price == null || l.price <= 0) {
      return {
        ok: false,
        message: `"${l.productName} ${l.sizeLabel}" için fiyat bilgisi yok. Lütfen sepetten çıkarın veya teklif isteyin.`,
      };
    }
    if (displayStock(l.stock) < l.qty) {
      return {
        ok: false,
        message: `"${l.productName} ${l.sizeLabel}" için yeterli stok yok.`,
      };
    }
  }

  const session = await auth();
  const userId = session?.user?.id ? parseInt(session.user.id, 10) : null;

  const vat = subtotal * siteConfig.vatRate;
  const shippingFee =
    subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.shippingFee;
  const total = subtotal + vat + shippingFee;

  const orderNumber = await nextOrderNumber();
  const d = parsed.data;

  await db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        email: d.email.toLowerCase().trim(),
        fullName: d.fullName,
        phone: d.phone,
        city: d.city,
        district: d.district || null,
        shippingAddress: d.shippingAddress,
        note: d.note || null,
        status: "AWAITING_PAYMENT",
        paymentMethod: "BANK_TRANSFER",
        subtotal,
        vat,
        shippingFee,
        total,
      },
    });

    for (const l of lines) {
      await tx.orderItem.create({
        data: {
          orderId: order.id,
          variantId: l.variantId,
          productName: l.productName,
          sizeLabel: l.sizeLabel,
          sku: l.sku,
          unitPrice: l.price ?? 0,
          qty: l.qty,
        },
      });
      // Stok düş
      await tx.productVariant.update({
        where: { id: l.variantId },
        data: { stock: { decrement: l.qty } },
      });
    }

    // Sepeti boşalt
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
  });

  return { ok: true, message: "Siparişiniz alındı.", orderNumber };
}
