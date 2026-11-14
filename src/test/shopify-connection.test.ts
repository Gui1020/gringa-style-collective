import { describe, expect, it } from "vitest";
import { summarizeCatalog, type DiagnosticProduct } from "@/lib/shopify-connection";

const product = (amount: string, image: boolean, available: boolean): DiagnosticProduct => ({
  availableForSale: available,
  images: { nodes: image ? [{ url: "https://example.com/product.jpg" }] : [] },
  variants: { nodes: [{ availableForSale: available, price: { amount } }] },
});

describe("Shopify connection catalog checks", () => {
  it("does not treat the seven zero-price unavailable selections as ready to sell", () => {
    expect(summarizeCatalog(Array.from({ length: 7 }, () => product("0", false, false)))).toEqual({
      sampled: 7, ready: 0, missingPrice: 7, missingImages: 7, unavailable: 7,
    });
  });
  it("reports empty catalog as connected but with no ready products", () => {
    expect(summarizeCatalog([]).ready).toBe(0);
  });
  it("counts only products with a sellable priced variant and photo", () => {
    expect(summarizeCatalog([product("199.90", true, true), product("199.90", false, true), product("199.90", true, false)]).ready).toBe(1);
  });
});