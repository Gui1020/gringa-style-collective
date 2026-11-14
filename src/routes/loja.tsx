import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { z } from "zod";
import { ProductGrid } from "@/components/store/ProductGrid";
import { getCategoria, productsQueryOptions } from "@/lib/shopify";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  categoria: z.enum(["todos", "roupas", "calcados"]).catch("todos").default("todos"),
});

export const Route = createFileRoute("/loja")({
  validateSearch: (search) => searchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Loja — Gringastore" },
      {
        name: "description",
        content: "Todas as roupas e calçados da Gringastore. Filtre por categoria e marca.",
      },
      { property: "og:title", content: "Loja — Gringastore" },
      {
        property: "og:description",
        content: "Todas as roupas e calçados da Gringastore. Filtre por categoria e marca.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions(100)),
  component: Loja,
});

const tabs = [
  { value: "todos" as const, label: "Tudo" },
  { value: "roupas" as const, label: "Roupas" },
  { value: "calcados" as const, label: "Calçados" },
];

function Loja() {
  const { categoria } = Route.useSearch();
  const { data: products } = useSuspenseQuery(productsQueryOptions(100));
  const [marca, setMarca] = useState<string | null>(null);

  const byCategoria = useMemo(
    () => (categoria === "todos" ? products : products.filter((p) => getCategoria(p) === categoria)),
    [products, categoria],
  );
  const marcas = useMemo(
    () => Array.from(new Set(byCategoria.map((p) => p.node.vendor).filter(Boolean))).sort(),
    [byCategoria],
  );
  const visible = marca ? byCategoria.filter((p) => p.node.vendor === marca) : byCategoria;
  const title = tabs.find((t) => t.value === categoria)?.label ?? "Tudo";

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Loja</p>
      <h1 className="mt-2 font-display text-6xl uppercase md:text-8xl">{title}</h1>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-border pb-6">
        {tabs.map((t) => (
          <Link
            key={t.value}
            to="/loja"
            search={{ categoria: t.value }}
            onClick={() => setMarca(null)}
            className={cn(
              "border px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition-colors",
              categoria === t.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {marcas.length > 1 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-xs uppercase tracking-widest text-muted-foreground">Marcas</span>
          {[null, ...marcas].map((m) => (
            <button
              key={m ?? "all"}
              type="button"
              onClick={() => setMarca(m)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                marca === m
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {m ?? "Todas"}
            </button>
          ))}
        </div>
      )}

      <p className="mb-8 mt-6 text-sm text-muted-foreground">
        {visible.length} {visible.length === 1 ? "produto" : "produtos"}
      </p>
      <ProductGrid products={visible} />
    </section>
  );
}
