/**
 * Akıllı arama normalizasyonu.
 * Hedef: "M8X30", "8x30", "8*30", "8 x 30", "m8 x30" → aynı kanonik token'lar.
 * Ayrıca Türkçe karakter düzleştirme ve DIN/ISO kodu birleştirme.
 */

/** Türkçe karakterleri ASCII'ye indirger, küçük harfe çevirir */
export function foldTr(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/i̇/g, "i")
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/â/g, "a")
    .replace(/î/g, "i")
    .replace(/û/g, "u");
}

/**
 * Metindeki ölçü kalıplarını kanonik token'lara çevirir:
 *  "m8x30" | "8x30" | "8*30" | "8 x 30" | "M8 X 30" → "m8x30 m8 l30"
 *  "m8" → "m8"
 * DIN/ISO kodlarını birleştirir: "din 933" → "din933"
 */
export function normalizeQuery(input: string): string {
  let s = foldTr(input);

  // ölçü: (m)?<sayı> [x*×] <sayı>  → kanonik "m8x30" + parçaları
  s = s.replace(
    /\bm?\s*(\d+(?:[.,]\d+)?)\s*[x*×]\s*(\d+(?:[.,]\d+)?)\b/g,
    (_m, d: string, l: string) => {
      const dd = d.replace(",", ".");
      const ll = l.replace(",", ".");
      return ` m${dd}x${ll} m${dd} l${ll} `;
    }
  );

  // tek başına çap: "m8" → koru (zaten m8)
  // din/iso/inx kodu birleştir: "din 933" → "din933" (hem ayrı hem bitişik kalsın)
  s = s.replace(/\b(din|iso|inx)\s+(\d+(?:[-.]\d+)?)\b/g, " $1$2 $1 $2 ");

  // noktalama temizle
  s = s.replace(/[^\w\s.]/g, " ").replace(/\s+/g, " ").trim();
  return s;
}

/**
 * Ürün adı/alanlarından indekslenecek metni üretir
 * (sorgu normalizasyonu ile aynı kurallar).
 */
export function normalizeForIndex(text: string): string {
  return normalizeQuery(text);
}

/**
 * Token sınıflandırma: "hard" token'lar sonuçta MUTLAKA bulunmalıdır
 * (çap, uzunluk, ölçü, DIN/ISO kodu, çıplak kod sayısı, kalite).
 * Kalanlar "soft" — fuzzy/eş anlamlı metin araması yapılır.
 */
export function classifyTokens(tokens: string[]): {
  hard: string[];
  soft: string[];
} {
  const hard: string[] = [];
  const soft: string[] = [];
  for (const t of tokens) {
    if (
      /^m\d+(?:\.\d+)?$/.test(t) || // çap: m8
      /^l\d+(?:\.\d+)?$/.test(t) || // uzunluk: l30
      /^m\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(t) || // tam ölçü: m8x30
      /^(din|iso|inx)\d+(?:[-.]\d+)?$/.test(t) || // kod: din933
      /^\d{3,}(?:[-.]\d+)?$/.test(t) || // çıplak kod: 933, 7380
      /^a[24]$/.test(t) // kalite: a2 / a4
    ) {
      hard.push(t);
    } else if (!/^(din|iso|inx)$/.test(t)) {
      // "din"/"iso" tek başına ayırt edici değil; ne hard ne soft
      soft.push(t);
    }
  }
  return { hard, soft };
}

/**
 * Bir hard token, dokümanın normalize edilmiş metninde kelime olarak geçiyor mu?
 * "m8x30" için ölçünün parçaları (m8 VE l30) da kabul edilir.
 */
export function docMatchesHardToken(paddedDocText: string, token: string): boolean {
  const has = (t: string) => paddedDocText.includes(` ${t} `);
  if (has(token)) return true;
  const m = /^m(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)$/.exec(token);
  if (m) return has(`m${m[1]}`) && has(`l${m[2]}`);
  return false;
}
