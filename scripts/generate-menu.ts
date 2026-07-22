/** Demo: mega menü verisini tek JSON'a yazar (her sayfaya gömülmesin) */
import * as fs from "node:fs";
import * as path from "node:path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const cats = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, parentId: true, image: true },
  });
  const roots = cats.filter((c) => c.parentId == null);
  const tree = roots.map((r) => ({
    name: r.name,
    slug: r.slug,
    image: r.image,
    children: cats
      .filter((c) => c.parentId === r.id)
      .map((c) => ({ name: c.name, slug: c.slug, image: c.image })),
  }));

  const out = path.join(__dirname, "..", "public", "menu.json");
  fs.writeFileSync(out, JSON.stringify(tree), "utf-8");
  console.log(`menu.json: ${roots.length} ana kategori, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
}

main().finally(() => db.$disconnect());
