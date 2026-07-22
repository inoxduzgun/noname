/**
 * Yönetici hesabı oluşturur.
 * Kullanım: npx tsx scraper/create-admin.ts <eposta> <sifre>
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = (process.argv[2] ?? "admin@inoksa.local").toLowerCase();
  const password = process.argv[3] ?? "admin123";

  await db.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
    create: {
      email,
      name: "Yönetici",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  console.log(`Yönetici hazır: ${email} / ${password}`);
  console.log("Giriş sonrası /admin adresine gidin. Şifreyi mutlaka değiştirin!");
}

main().finally(() => db.$disconnect());
