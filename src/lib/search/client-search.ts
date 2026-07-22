/**
 * Demo sürüm: tarayıcıda çalışan arama.
 * public/search-index.json'ı bir kez indirir, MiniSearch ile
 * sunucudaki mantığın aynısını (hard-token zorunlu filtre) uygular.
 */
import MiniSearch from "minisearch";
import {
  normalizeQuery,
  classifyTokens,
  docMatchesHardToken,
} from "./normalize";
import { expandTokens } from "./synonyms";

export interface ClientDoc {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category: string;
  image: string | null;
  minPrice: number | null;
  searchText: string;
}

let mini: MiniSearch<ClientDoc> | null = null;
let docs = new Map<number, ClientDoc>();
let loading: Promise<void> | null = null;

async function ensureIndex(): Promise<void> {
  if (mini) return;
  if (!loading) {
    loading = (async () => {
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/noname";
      const res = await fetch(`${base}/search-index.json`);
      const rows = (await res.json()) as ClientDoc[];
      const m = new MiniSearch<ClientDoc>({
        fields: ["name", "searchText", "sku", "category"],
        storeFields: [],
        searchOptions: { boost: { sku: 3, name: 2 }, prefix: true, fuzzy: 0.2 },
      });
      m.addAll(rows);
      docs = new Map(rows.map((r) => [r.id, r]));
      mini = m;
    })();
  }
  await loading;
}

export async function clientSearch(query: string, limit = 8): Promise<ClientDoc[]> {
  await ensureIndex();
  if (!mini) return [];

  const rawTokens = normalizeQuery(query).split(" ").filter(Boolean);
  if (rawTokens.length === 0) return [];
  const { hard, soft } = classifyTokens(rawTokens);

  let candidates: ClientDoc[];
  if (soft.length > 0) {
    const q = expandTokens(soft).join(" ");
    candidates = mini
      .search(q, { combineWith: "OR" })
      .map((r) => docs.get(r.id as number))
      .filter((d): d is ClientDoc => !!d);
  } else {
    candidates = [...docs.values()];
  }

  let filtered = candidates;
  if (hard.length > 0) {
    filtered = candidates.filter((d) => {
      const padded = ` ${d.searchText} `;
      return hard.every((t) => docMatchesHardToken(padded, t));
    });
  }

  if (filtered.length === 0) {
    const q = expandTokens(rawTokens).join(" ");
    filtered = mini
      .search(q, { combineWith: "OR" })
      .map((r) => docs.get(r.id as number))
      .filter((d): d is ClientDoc => !!d);
  }

  return filtered.slice(0, limit);
}
