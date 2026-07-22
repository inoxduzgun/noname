/** Arama kalıplarının normalize sonuçlarını ve DB üzerinde arama sonuçlarını yazdırır */
import { normalizeQuery } from "../src/lib/search/normalize";
import { expandTokens } from "../src/lib/search/synonyms";

const patterns = [
  "M8X30",
  "8x30",
  "8*30",
  "8 x 30",
  "din 933",
  "DIN933",
  "akb",
  "civta",
  "imbus m6",
  "paslanmaz rondela",
  "hex bolt",
  "M8",
];

for (const p of patterns) {
  const n = normalizeQuery(p);
  const t = expandTokens(n.split(" ").filter(Boolean));
  console.log(`"${p}" -> [${t.join(", ")}]`);
}
