/**
 * Eş anlamlılar / halk arasındaki adlar sözlüğü.
 * Sorgu token'ları bu sözlükle genişletilir; indeks tarafında da
 * ürün metnine eklenerek çift yönlü eşleşme sağlanır.
 * Anahtarlar foldTr uygulanmış (ASCII) halde yazılmalıdır.
 */
export const SYNONYMS: Record<string, string[]> = {
  // kısaltmalar
  akb: ["altikose", "alti", "kose", "basli", "civata"],
  ysb: ["yildiz", "silindir", "basli"],
  yhb: ["yildiz", "havsa", "basli", "havsabasli"],
  ymb: ["yildiz", "mercimek", "basli"],
  skb: ["silindir", "kafa", "basli"],

  // İngilizce adlar
  hex: ["altikose"],
  bolt: ["civata"],
  hexbolt: ["altikose", "civata"],
  nut: ["somun"],
  washer: ["pul", "rondela"],
  screw: ["vida"],
  stud: ["saplama", "gijon"],

  // halk deyimleri / alternatif adlar
  rondela: ["pul"],
  pul: ["rondela"],
  saplama: ["gijon", "din976"],
  gijon: ["saplama"],
  imbus: ["allen", "alyan", "alyen", "din912"],
  inbus: ["imbus", "allen", "alyan"],
  allen: ["imbus", "alyan"],
  alyan: ["imbus", "allen"],
  alyen: ["imbus", "allen"],
  yildiz: ["torx", "phillips"],
  torx: ["yildiz", "tx"],
  tx: ["torx"],
  setiskur: ["setskur", "vida"],
  setskur: ["setiskur"],
  fiberli: ["kilitli", "din985"],
  kilitli: ["fiberli"],
  kelebek: ["din315", "din316"],
  kor: ["kapak"],
  tirfon: ["trifon"],
  trifon: ["tirfon", "din571", "agac", "vidasi"],
  matkap: ["matkaplu", "apex"],
  apex: ["matkaplu", "matkap", "uclu", "vida"],
  sunta: ["ahsap", "agac"],
  agac: ["ahsap", "sunta"],
  ahsap: ["agac", "sunta"],
  percin: ["pop", "rivet"],
  rivet: ["percin"],
  civata: ["bolt", "vida"],
  civta: ["civata"], // yaygın yazım hatası
  cıvata: ["civata"],
  vida: ["screw"],
  somun: ["nut"],
  paslanmaz: ["inox", "kroma", "304", "316"],
  inox: ["paslanmaz"],
  kroma: ["paslanmaz"],
  "304": ["a2", "paslanmaz"],
  "316": ["a4", "paslanmaz"],
  a2: ["304"],
  a4: ["316"],
  gresorluk: ["grasorluk", "gres"],
  grasorluk: ["gresorluk"],
  segman: ["emniyet", "halkasi"],
  kopilya: ["maskot", "pim"],
  kama: ["din6885"],
  dubel: ["dubeli"],
  kelepce: ["hortum", "sikma"],
};

/** Sorgu token listesini eş anlamlılarla genişletir */
export function expandTokens(tokens: string[]): string[] {
  const out = new Set(tokens);
  for (const t of tokens) {
    const syns = SYNONYMS[t];
    if (syns) for (const s of syns) out.add(s);
  }
  return [...out];
}
