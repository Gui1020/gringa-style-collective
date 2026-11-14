import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ShopifyProduct } from "@/lib/shopify";
import type { CatalogFilters } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

export function ProductRail({
  kicker,
  title,
  products,
  moreSearch,
}: {
  kicker: string;
  title: string;
  products: ShopifyProduct[];
  moreSearch?: CatalogFilters;
}) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{kicker}</p>
          <h2 className="mt-2 font-display text-5xl uppercase md:text-6xl">{title}</h2>
        </div>
        {moreSearch && (
          <Link
            to="/loja"
            search={moreSearch}
            className="hidden items-center gap-2 text-sm font-semibold uppercase tracking-widest hover:text-primary sm:flex"
          >
            Ver tudo <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, 8).map((p) => (
          <ProductCard key={p.node.id} product={p} />
        ))}
      </div>
    </section>
  );
}
