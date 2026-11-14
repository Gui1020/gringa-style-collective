import { describe, expect, it } from "vitest";
import { applyFilters, parseCatalogSearch } from "@/lib/catalog";
import { getCategoria, getDiscountPercent, isOnSale, type ShopifyProduct } from "@/lib/shopify";
import { safeRedirect } from "@/lib/safe-redirect";

const brl = (amount: string) => ({ amount, currencyCode: "BRL" });

function product(p: {
  title: string;
  vendor?: string;
  type?: string;
  price: string;
  compareAt?: string;
  sizes?: string[];
  colors?: string[];
}): ShopifyProduct {
  const options = [
    ...(p.sizes ? [{ name: "Tamanho", values: p.sizes }] : []),
    ...(p.colors ? [{ name: "Cor", values: p.colors }] : []),
  ];
  return {
    node: {
      id: p.title,
      title: p.title,
      description: "",
      handle: p.title.toLowerCase(),
      vendor: p.vendor ?? "Nike",
      productType: p.type ?? "",
      tags: [],
      createdAt: "2026-01-01",
      availableForSale: true,
      priceRange: { minVariantPrice: brl(p.price), maxVariantPrice: brl(p.price) },
      compareAtPriceRange: { maxVariantPrice: brl(p.compareAt ?? "0") },
      images: { edges: [] },
      options,
      variants: {
        edges: [
          {
            node: {
              id: `${p.title}-v`,
              title: "v",
              price: brl(p.price),
              compareAtPrice: p.compareAt ? brl(p.compareAt) : null,
              availableForSale: true,
              image: null,
              selectedOptions: [],
            },
          },
        ],
      },
    },
  };
}

const tenis = product({ title: "Tênis Air", type: "Calçados", price: "500", compareAt: "700", sizes: ["40", "41"] });
const moletom = product({ title: "Moletom", vendor: "Tommy Hilfiger", price: "300", sizes: ["M"], colors: ["Preto"] });

describe("ofertas", () => {
  it("a product with compare-at above price is on sale, with the right percent", () => {
    expect(isOnSale(tenis)).toBe(true);
    expect(getDiscountPercent(brl("500"), brl("700"))).toBe(29);
  });
  it("a product without compare-at price is not on sale", () => {
    expect(isOnSale(moletom)).toBe(false);
  });
});

describe("categorias", () => {
  it("shoes go to calçados and the rest to roupas", () => {
    expect(getCategoria(tenis)).toBe("calcados");
    expect(getCategoria(moletom)).toBe("roupas");
  });
});

describe("filtros da loja", () => {
  const all = [tenis, moletom];
  it("price range keeps only products inside it", () => {
    expect(applyFilters(all, { min: 400, max: 600 }).map((p) => p.node.title)).toEqual(["Tênis Air"]);
  });
  it("brand, size and color filters match options", () => {
    expect(applyFilters(all, { marca: "Tommy Hilfiger" })).toHaveLength(1);
    expect(applyFilters(all, { tamanho: "41" })[0]?.node.title).toBe("Tênis Air");
    expect(applyFilters(all, { cor: "Preto" })[0]?.node.title).toBe("Moletom");
  });
  it("search ignores accents and case", () => {
    expect(applyFilters(all, { q: "tenis" })[0]?.node.title).toBe("Tênis Air");
  });
  it("ofertas filter shows only sale items", () => {
    expect(applyFilters(all, { oferta: true }).map((p) => p.node.title)).toEqual(["Tênis Air"]);
  });
  it("invalid URL values are ignored", () => {
    expect(parseCatalogSearch({ min: "-5", ordem: "hack", categoria: "x" })).toMatchObject({
      min: undefined,
      ordem: undefined,
      categoria: undefined,
    });
  });
});

describe("login redirect", () => {
  it("only allows same-site paths", () => {
    expect(safeRedirect("/favoritos")).toBe("/favoritos");
    expect(safeRedirect("https://evil.com")).toBe("/conta");
    expect(safeRedirect("//evil.com")).toBe("/conta");
  });
});
