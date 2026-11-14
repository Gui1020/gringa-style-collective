import {
  getCategoria,
  getOptionValues,
  isOnSale,
  normalize,
  type Categoria,
  type ProductListOptions,
  type ShopifyProduct,
} from "./shopify";

export type Ordem = "lancamentos" | "populares" | "menor-preco" | "maior-preco";

export interface CatalogFilters {
  categoria?: Categoria | undefined;
  q?: string | undefined;
  marca?: string | undefined;
  tamanho?: string | undefined;
  cor?: string | undefined;
  min?: number | undefined;
  max?: number | undefined;
  ordem?: Ordem | undefined;
  oferta?: boolean | undefined;
}

const ORDENS: Ordem[] = ["lancamentos", "populares", "menor-preco", "maior-preco"];

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 100) : undefined);
const num = (v: unknown) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? parseFloat(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** Parses untrusted URL search params into catalog filters. */
export function parseCatalogSearch(search: Record<string, unknown>): CatalogFilters {
  const categoria = search["categoria"];
  return {
    categoria: categoria === "roupas" || categoria === "calcados" || categoria === "todos" ? categoria : undefined,
    q: str(search["q"]),
    marca: str(search["marca"]),
    tamanho: str(search["tamanho"]),
    cor: str(search["cor"]),
    min: num(search["min"]),
    max: num(search["max"]),
    ordem: ORDENS.includes(search["ordem"] as Ordem) ? (search["ordem"] as Ordem) : undefined,
    oferta: search["oferta"] === true || search["oferta"] === "true" ? true : undefined,
  };
}

/** Maps the chosen sort to a Shopify Storefront sort. */
export function sortToQuery(ordem: Ordem | undefined): ProductListOptions {
  switch (ordem) {
    case "populares":
      return { first: 250, sortKey: "BEST_SELLING", reverse: false };
    case "menor-preco":
      return { first: 250, sortKey: "PRICE", reverse: false };
    case "maior-preco":
      return { first: 250, sortKey: "PRICE", reverse: true };
    default:
      return { first: 250, sortKey: "CREATED_AT", reverse: true };
  }
}

function price(p: ShopifyProduct) {
  return parseFloat(p.node.priceRange.minVariantPrice.amount);
}

export function applyFilters(products: ShopifyProduct[], f: CatalogFilters): ShopifyProduct[] {
  const q = f.q ? normalize(f.q) : "";
  return products.filter((p) => {
    if (f.categoria && f.categoria !== "todos" && getCategoria(p) !== f.categoria) return false;
    if (f.marca && p.node.vendor !== f.marca) return false;
    if (f.oferta && !isOnSale(p)) return false;
    if (f.tamanho && !getOptionValues(p, "size").includes(f.tamanho)) return false;
    if (f.cor && !getOptionValues(p, "color").includes(f.cor)) return false;
    if (f.min !== undefined && price(p) < f.min) return false;
    if (f.max !== undefined && price(p) > f.max) return false;
    if (q) {
      const hay = normalize(
        [p.node.title, p.node.vendor, p.node.productType, p.node.tags.join(" "), p.node.description].join(" "),
      );
      if (!q.split(/\s+/).every((term) => hay.includes(term))) return false;
    }
    return true;
  });
}

export function facetValues(products: ShopifyProduct[]) {
  const uniq = (xs: string[]) => Array.from(new Set(xs.filter(Boolean)));
  const sizes = uniq(products.flatMap((p) => getOptionValues(p, "size")));
  // Numeric sizes (shoes) sort numerically; clothing sizes keep a natural order.
  const order = ["PP", "P", "M", "G", "GG", "XG", "XS", "S", "L", "XL", "XXL"];
  sizes.sort((a, b) => {
    const na = parseFloat(a), nb = parseFloat(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    const ia = order.indexOf(a.toUpperCase()), ib = order.indexOf(b.toUpperCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    return a.localeCompare(b);
  });
  return {
    brands: uniq(products.map((p) => p.node.vendor)).sort(),
    sizes,
    colors: uniq(products.flatMap((p) => getOptionValues(p, "color"))).sort(),
  };
}

export function hasActiveFilters(f: CatalogFilters) {
  return !!(f.q || f.marca || f.tamanho || f.cor || f.min !== undefined || f.max !== undefined || f.oferta || (f.categoria && f.categoria !== "todos"));
}
