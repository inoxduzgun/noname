/**
 * MiniSearch tabanlı arama indeksi (sunucu belleğinde singleton).
 * Ürün değişikliğinden sonra refreshSearchIndex() çağrılmalıdır.
 */
import MiniSearch from "minisearch";
import { db } from "@/lib/db";
import { displayStock } from "@/lib/catalog";
import {
  normalizeForIndex,
  normalizeQuery,
  classifyTokens,
  docMatchesHardToken,
} from "./normalize";
import { expandTokens } from "./synonyms";

export interface SearchDoc {
  id: number;
  name: string;
  slug: string;
  sku: string;
  searchText: string;
  categoryName: string;
  image: string | null;
  minPrice: number | null;
  inStock: boolean;
}

type SearchState = {
  mini: MiniSearch<SearchDoc> | null;
  docs: Map<number, SearchDoc>;
  builtAt: number;
  building: Promise<void> | null;
};

const g = globalThis as unknown as { __searchState?: SearchState };
const state: SearchState = (g.__searchState ??= {
  mini: null,
  docs: new Map(),
  builtAt: 0,
  building: null,
});

async function buildIndex(): Promise<void> {
  const products = await db.product.findMany({
    where: { isActive: true },
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      variants: {
        where: { isActive: true },
        select: { price: true, stock: true, sizeLabel: true },
      },
    },
  });

  const mini = new MiniSearch<SearchDoc>({
    fields: ["name", "searchText", "sku", "categoryName"],
    storeFields: [],
    searchOptions: {
      boost: { sku: 3, name: 2 },
      prefix: true,
      fuzzy: 0.2,
    },
  });

  const docs = new Map<number, SearchDoc>();
  const rows: SearchDoc[] = products.map((p) => {
    const prices = p.variants
      .map((v) => v.price)
      .filter((x): x is number => x != null && x > 0);
    const sizeText = p.variants.map((v) => v.sizeLabel).join(" ");
    const doc: SearchDoc = {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.baseSku ?? "",
      searchText: normalizeForIndex(
        [p.name, p.searchText, p.category.name, sizeText, p.dinCode ?? "", p.material ?? ""].join(" ")
      ),
      categoryName: p.category.name,
      image: p.images[0]?.url ?? null,
      minPrice: prices.length ? Math.min(...prices) : null,
      inStock: p.variants.some((v) => displayStock(v.stock) > 0),
    };
    docs.set(p.id, doc);
    return doc;
  });

  mini.addAll(rows);
  state.mini = mini;
  state.docs = docs;
  state.builtAt = Date.now();
}

async function ensureIndex(): Promise<void> {
  if (state.mini && Date.now() - state.builtAt < 10 * 60 * 1000) return;
  if (!state.building) {
    state.building = buildIndex().finally(() => {
      state.building = null;
    });
  }
  await state.building;
}

/** Ürün/fiyat değişikliği sonrası çağrılır — indeks bir sonraki aramada yeniden kurulur */
export function refreshSearchIndex() {
  state.builtAt = 0;
}

export async function searchProducts(query: string, limit = 8): Promise<SearchDoc[]> {
  await ensureIndex();
  if (!state.mini) return [];

  const normalized = normalizeQuery(query);
  const rawTokens = normalized.split(" ").filter(Boolean);
  if (rawTokens.length === 0) return [];

  // Hard token'lar (çap/uzunluk/kod/kalite) zorunlu filtre;
  // soft token'lar eş anlamlı genişletmeli metin araması.
  const { hard, soft } = classifyTokens(rawTokens);

  // Sıralama adayları: soft token varsa MiniSearch skoruyla, yoksa tüm dokümanlar
  let candidates: SearchDoc[];
  if (soft.length > 0) {
    const q = expandTokens(soft).join(" ");
    candidates = state.mini
      .search(q, { combineWith: "OR" })
      .map((r) => state.docs.get(r.id as number))
      .filter((d): d is SearchDoc => !!d);
  } else {
    candidates = [...state.docs.values()];
  }

  // Zorunlu filtre: her hard token dokümanda kelime olarak geçmeli
  let filtered = candidates;
  if (hard.length > 0) {
    filtered = candidates.filter((d) => {
      const padded = ` ${d.searchText} `;
      return hard.every((t) => docMatchesHardToken(padded, t));
    });
  }

  // Hiç sonuç kalmadıysa eski gevşek davranışa dön (arama boş kalmasın)
  if (filtered.length === 0) {
    const q = expandTokens(rawTokens).join(" ");
    filtered = state.mini
      .search(q, { combineWith: "OR" })
      .map((r) => state.docs.get(r.id as number))
      .filter((d): d is SearchDoc => !!d);
  }

  return filtered.slice(0, limit);
}
