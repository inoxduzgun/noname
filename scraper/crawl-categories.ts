/**
 * Aşama 1: Ana sayfa mega menüsünden kategori ağacını çıkarır.
 * Çıktı: output/categories.json
 */
import * as cheerio from "cheerio";
import { fetchHtml, writeJson, BASE } from "./lib";

export interface CrawledCategory {
  name: string;
  slug: string;
  image: string | null;
  children: { name: string; slug: string; image: string | null }[];
}

function slugFromHref(href: string): string | null {
  const m = /\/kategori\/([^/?#]+)/.exec(href);
  return m ? m[1] : null;
}

async function main() {
  const html = await fetchHtml(BASE + "/");
  const $ = cheerio.load(html);

  const cats: CrawledCategory[] = [];

  $("#navigation .category-level-1 > ul > li").each((_, li) => {
    const $li = $(li);
    const a = $li.children("a").first();
    const slug = slugFromHref(a.attr("href") ?? "");
    if (!slug) return;
    const name = a.text().trim().replace(/\s+/g, " ");

    const children: CrawledCategory["children"] = [];
    $li.find(".sub-category li a").each((_, ca) => {
      const $ca = $(ca);
      const cslug = slugFromHref($ca.attr("href") ?? "");
      if (!cslug) return;
      const cname = ($ca.find("span").last().text() || $ca.attr("title") || "")
        .trim()
        .replace(/\s+/g, " ");
      const img = $ca.find("img").attr("src") ?? null;
      if (cname && !children.some((c) => c.slug === cslug)) {
        children.push({
          name: cname,
          slug: cslug,
          image: img ? (img.startsWith("//") ? "https:" + img : img) : null,
        });
      }
    });

    cats.push({ name, slug, image: null, children });
  });

  writeJson("categories.json", cats);
  const total = cats.reduce((s, c) => s + c.children.length, 0);
  console.log(`${cats.length} ana kategori, ${total} alt kategori kaydedildi.`);
  for (const c of cats) console.log(` - ${c.name} (${c.children.length})`);
}

main();
