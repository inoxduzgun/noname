/** Tek seferlik keşif: örnek sayfaları indirip scratch klasörüne kaydeder */
import * as fs from "node:fs";
import { fetchHtml, BASE } from "./lib";

const OUT = process.argv[2] ?? ".";

async function main() {
  const pages: [string, string][] = [
    ["home.html", BASE + "/"],
    ["cat.html", BASE + "/kategori/din-933-paslanmaz-alti-kose-tam-dis-civata"],
    ["prod.html", BASE + "/urun/m6-din-933-a2-alti-kose-tam-dis"],
  ];
  for (const [name, url] of pages) {
    console.log("indiriliyor:", url);
    const html = await fetchHtml(url);
    fs.writeFileSync(`${OUT}/${name}`, html, "utf-8");
    console.log("  kaydedildi:", name, html.length, "bayt");
  }
}

main();
