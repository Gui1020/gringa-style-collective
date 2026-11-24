import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductGrid } from "@/components/store/ProductGrid";
import { productsQueryOptions } from "@/lib/shopify";
import {
  applyFilters,
  facetValues,
  hasActiveFilters,
  parseCatalogSearch,
  sortToQuery,
  type CatalogFilters,
  type Ordem,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalLink,
  jsonLdScript,
} from "@/lib/seo";

export const Route = createFileRoute("/loja")({
  validateSearch: (search: Record<string, unknown>): CatalogFilters => parseCatalogSearch(search),
  loaderDeps: ({ search }) => ({ ordem: search.ordem }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(productsQueryOptions(sortToQuery(deps.ordem))),
  head: () => ({
    meta: [
      { title: "Loja — Gringastore" },
      {
        name: "description",
        content: "Roupas e calçados originais das melhores marcas dos EUA. Filtre por categoria, marca, tamanho, cor e preço.",
      },
      { property: "og:title", content: "Loja — Gringastore" },
      { property: "og:description", content: "Roupas e calçados originais das melhores marcas dos EUA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: absoluteUrl("/loja") },
    ],
    links: [canonicalLink("/loja")],
    scripts: [
      jsonLdScript(
        breadcrumbJsonLd([
          { name: "Início", path: "/" },
          { name: "Loja", path: "/loja" },
        ]),
      ),
    ],
  }),
  component: Loja,
});

const categorias = [
  { value: undefined, label: "Tudo" },
  { value: "roupas" as const, label: "Roupas" },
  { value: "calcados" as const, label: "Calçados" },
];

const ordens: { value: Ordem; label: string }[] = [
  { value: "lancamentos", label: "Lançamentos" },
  { value: "populares", label: "Mais vendidos" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
];

function Loja() {
  const filters = Route.useSearch();
  const navigate = useNavigate({ from: "/loja" });
  const { data: products } = useSuspenseQuery(productsQueryOptions(sortToQuery(filters.ordem)));
  const [showFilters, setShowFilters] = useState(false);

  const byCategory = useMemo(
    () => applyFilters(products, { categoria: filters.categoria }),
    [products, filters.categoria],
  );
  const facets = useMemo(() => facetValues(byCategory), [byCategory]);
  const visible = useMemo(() => applyFilters(products, filters), [products, filters]);

  const set = (patch: Partial<CatalogFilters>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const title = filters.q
    ? `"${filters.q}"`
    : filters.oferta
      ? "Ofertas"
      : filters.categoria === "roupas"
        ? "Roupas"
        : filters.categoria === "calcados"
          ? "Calçados"
          : filters.ordem === "populares"
            ? "Mais vendidos"
            : filters.ordem === "lancamentos"
              ? "Lançamentos"
              : "Loja";

  const onPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const min = parseFloat(String(fd.get("min")));
    const max = parseFloat(String(fd.get("max")));
    set({ min: Number.isFinite(min) ? min : undefined, max: Number.isFinite(max) ? max : undefined });
  };

  const panel = (
    <div className="space-y-8">
      <FilterGroup title="Categoria">
        {categorias.map((c) => (
          <Chip key={c.label} active={(filters.categoria ?? undefined) === c.value || (!filters.categoria && !c.value)} onClick={() => set({ categoria: c.value, tamanho: undefined })}>
            {c.label}
          </Chip>
        ))}
      </FilterGroup>
      {facets.brands.length > 0 && (
        <FilterGroup title="Marca">
          {facets.brands.map((b) => (
            <Chip key={b} active={filters.marca === b} onClick={() => set({ marca: filters.marca === b ? undefined : b })}>
              {b}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {facets.sizes.length > 0 && (
        <FilterGroup title="Tamanho">
          {facets.sizes.map((s) => (
            <Chip key={s} active={filters.tamanho === s} onClick={() => set({ tamanho: filters.tamanho === s ? undefined : s })}>
              {s}
            </Chip>
          ))}
        </FilterGroup>
      )}
      {facets.colors.length > 0 && (
        <FilterGroup title="Cor">
          {facets.colors.map((c) => (
            <Chip key={c} active={filters.cor === c} onClick={() => set({ cor: filters.cor === c ? undefined : c })}>
              {c}
            </Chip>
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Preço (R$)">
        <form key={`${filters.min}-${filters.max}`} onSubmit={onPrice} className="flex w-full items-center gap-2">
          <Input name="min" type="number" min={0} inputMode="numeric" placeholder="Mín" defaultValue={filters.min} className="h-9" aria-label="Preço mínimo" />
          <Input name="max" type="number" min={0} inputMode="numeric" placeholder="Máx" defaultValue={filters.max} className="h-9" aria-label="Preço máximo" />
          <Button type="submit" variant="frame" size="sm">OK</Button>
        </form>
      </FilterGroup>
      <FilterGroup title="Promoção">
        <Chip active={!!filters.oferta} onClick={() => set({ oferta: filters.oferta ? undefined : true })}>
          Só ofertas
        </Chip>
      </FilterGroup>
    </div>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
        {filters.q ? "Resultado da busca" : "Loja"}
      </p>
      <h1 className="mt-2 font-display text-6xl uppercase md:text-8xl">{title}</h1>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-b border-border pb-6">
        <Button variant="frame" size="sm" className="lg:hidden" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal /> Filtros
        </Button>
        <p className="text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? "produto" : "produtos"}
        </p>
        {hasActiveFilters(filters) && (
          <Link to="/loja" search={{ ordem: filters.ordem }} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <X className="h-3.5 w-3.5" /> Limpar filtros
          </Link>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          Ordenar
          <select
            value={filters.ordem ?? "lancamentos"}
            onChange={(e) => set({ ordem: e.target.value as Ordem })}
            className="h-9 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary"
          >
            {ordens.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className={cn("lg:block", showFilters ? "block" : "hidden")}>{panel}</aside>
        <ProductGrid products={visible} />
      </div>
    </section>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border px-3 py-1.5 text-xs font-semibold transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
