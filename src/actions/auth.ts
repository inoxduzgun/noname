"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { signIn } from "@/lib/auth";

const registerSchema = z.object({
  name: z.string().min(2, "Ad soyad en az 2 karakter olmalı."),
  email: z.string().email("Geçerli bir e-posta girin."),
  phone: z.string().min(10, "Geçerli bir telefon girin.").optional().or(z.literal("")),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı."),
});

export interface AuthResult {
  ok: boolean;
  message: string;
}

export async function registerUser(formData: FormData): Promise<AuthResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }
  const { name, email, phone, password } = parsed.data;
  const emailLower = email.toLowerCase().trim();

  const existing = await db.user.findUnique({ where: { email: emailLower } });
  if (existing) {
    return { ok: false, message: "Bu e-posta ile kayıtlı bir üyelik zaten var." };
  }

  await db.user.create({
    data: {
      email: emailLower,
      name,
      phone: phone || null,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  // Otomatik giriş
  try {
    await signIn("credentials", {
      email: emailLower,
      password,
      redirect: false,
    });
  } catch {
    // giriş başarısız olsa da kayıt tamam
  }

  return { ok: true, message: "Üyeliğiniz oluşturuldu." };
}

export async function loginUser(formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { ok: false, message: "E-posta ve şifre gerekli." };
  }
  try {
    await signIn("credentials", { email, password, redirect: false });
    return { ok: true, message: "Giriş başarılı." };
  } catch {
    return { ok: false, message: "E-posta veya şifre hatalı." };
  }
}
