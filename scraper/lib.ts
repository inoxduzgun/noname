import * as fs from "node:fs";
import * as path from "node:path";
import * as crypto from "node:crypto";

export const BASE = "https://www.kromarcivata.com.tr";
export const CACHE_DIR = path.join(__dirname, "cache");
export const OUT_DIR = path.join(__dirname, "output");

fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function cachePath(url: string) {
  const hash = crypto.createHash("md5").update(url).digest("hex");
  return path.join(CACHE_DIR, `${hash}.html`);
}

/** Karakter setini algılayarak HTML indir; cache-first, nazik bekleme + retry */
export async function fetchHtml(url: string): Promise<string> {
  const cp = cachePath(url);
  if (fs.existsSync(cp)) {
    return fs.readFileSync(cp, "utf-8");
  }

  let lastErr: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      // nazik bekleme: 700–1200ms
      await sleep(700 + Math.random() * 500);
      const res = await fetch(url, {
        headers: { "User-Agent": UA, "Accept-Language": "tr-TR,tr;q=0.9" },
        redirect: "follow",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const buf = Buffer.from(await res.arrayBuffer());

      // charset tespiti: header -> meta -> utf-8 varsayımı
      let charset = "";
      const ct = res.headers.get("content-type") ?? "";
      const m1 = /charset=([\w-]+)/i.exec(ct);
      if (m1) charset = m1[1].toLowerCase();
      if (!charset) {
        const head = buf.subarray(0, 2048).toString("latin1");
        const m2 = /charset=["']?([\w-]+)/i.exec(head);
        if (m2) charset = m2[1].toLowerCase();
      }
      if (!charset) charset = "utf-8";
      if (charset === "iso-8859-9") charset = "windows-1254";

      const html = new TextDecoder(charset as BufferEncoding | string).decode(buf);
      fs.writeFileSync(cp, html, "utf-8");
      return html;
    } catch (e) {
      lastErr = e;
      console.warn(`  ! deneme ${attempt} basarisiz: ${url} (${e})`);
      await sleep(1500 * attempt);
    }
  }
  throw lastErr;
}

export function writeJson(file: string, data: unknown) {
  fs.writeFileSync(path.join(OUT_DIR, file), JSON.stringify(data, null, 1), "utf-8");
}

export function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(OUT_DIR, file), "utf-8")) as T;
}

export function absUrl(href: string): string {
  if (href.startsWith("http")) return href;
  return BASE + (href.startsWith("/") ? href : "/" + href);
}
