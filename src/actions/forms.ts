"use server";

import { z } from "zod";
import { db } from "@/lib/db";

export interface FormResult {
  ok: boolean;
  message: string;
}

// ---- Toptan fiyat teklifi ----
const quoteSchema = z.object({
  companyName: z.string().min(2, "Firma adı girin."),
  contactName: z.string().min(2, "Yetkili kişi girin."),
  phone: z.string().min(10, "Geçerli bir telefon girin."),
  email: z.string().email("Geçerli bir e-posta girin."),
  productText: z.string().min(3, "Talep edilen ürünleri yazın."),
  quantityText: z.string().optional().or(z.literal("")),
  note: z.string().optional().or(z.literal("")),
});

export async function submitQuoteRequest(formData: FormData): Promise<FormResult> {
  const parsed = quoteSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    productText: formData.get("productText"),
    quantityText: formData.get("quantityText"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  await db.quoteRequest.create({
    data: {
      ...parsed.data,
      quantityText: parsed.data.quantityText || null,
      note: parsed.data.note || null,
    },
  });
  return {
    ok: true,
    message: "Teklif talebiniz alındı. En kısa sürede size dönüş yapacağız.",
  };
}

// ---- Havale bildirimi ----
const transferSchema = z.object({
  orderNumber: z.string().optional().or(z.literal("")),
  fullName: z.string().min(3, "Ad soyad girin."),
  bankName: z.string().min(2, "Banka adı girin."),
  amount: z.coerce.number().positive("Geçerli bir tutar girin."),
  transferDate: z.string().min(4, "Havale tarihi girin."),
  note: z.string().optional().or(z.literal("")),
});

export async function submitBankTransferNotice(
  formData: FormData
): Promise<FormResult> {
  const parsed = transferSchema.safeParse({
    orderNumber: formData.get("orderNumber"),
    fullName: formData.get("fullName"),
    bankName: formData.get("bankName"),
    amount: formData.get("amount"),
    transferDate: formData.get("transferDate"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  await db.bankTransferNotice.create({
    data: {
      ...parsed.data,
      orderNumber: parsed.data.orderNumber || null,
      note: parsed.data.note || null,
    },
  });
  return { ok: true, message: "Havale bildiriminiz alındı. Teşekkür ederiz." };
}

// ---- Kargo takibi ----
export async function trackOrder(formData: FormData): Promise<
  FormResult & {
    order?: {
      orderNumber: string;
      status: string;
      trackingNumber: string | null;
      carrier: string | null;
      createdAt: string;
    };
  }
> {
  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  if (!orderNumber || !email) {
    return { ok: false, message: "Sipariş numarası ve e-posta gerekli." };
  }
  const order = await db.order.findUnique({ where: { orderNumber } });
  if (!order || order.email !== email) {
    return { ok: false, message: "Sipariş bulunamadı. Bilgileri kontrol edin." };
  }
  return {
    ok: true,
    message: "Sipariş bulundu.",
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      trackingNumber: order.trackingNumber,
      carrier: order.carrier,
      createdAt: order.createdAt.toISOString(),
    },
  };
}

// ---- E-bülten ----
export async function subscribeNewsletter(formData: FormData): Promise<FormResult> {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Geçerli bir e-posta girin." };
  }
  await db.newsletterSubscriber.upsert({
    where: { email },
    update: {},
    create: { email },
  });
  return { ok: true, message: "E-bülten kaydınız alındı." };
}
