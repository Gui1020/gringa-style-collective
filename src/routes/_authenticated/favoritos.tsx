import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueries } from "@tanstack/react-query";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountNav } from "@/components/store/AccountNav";
import { PageHeader } from "@/components/store/PageHeader";
import { ProductCard } from "@/components/store/ProductCard";
import { useFavorites } from "@/hooks/useFavorites";
import { productQueryOptions, type ShopifyProduct } from "@/lib/shopify";

export const Route = createFileRoute("/_authenticated/favoritos")({
  head: () => ({
    meta: [
      { title: "Favoritos — Gringastore" },
      { name: "description", content: "Os produtos que você salvou na Gringastore." },
      { property: "og:title", content: "Favoritos — Gringastore" },
      { property: "og:description", content: "Os produtos que você salvou." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { handles, isLoading } = useFavorites();
  const products = useQueries({ queries: handles.map((h) => productQueryOptions(h)) });
  const loaded = products.map((p) => p.data).filter((p): p is ShopifyProduct => !!p);
  const pending = isLoading || products.some((p) => p.isLoading);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Minha conta" title="Favoritos" />
      <AccountNav />
      {pending ? (
        <Loader2 className="animate-spin" />
      ) : loaded.length === 0 ? (
        <div className="border border-dashed border-border py-20 text-center">
          <Heart className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-4 font-display text-2xl uppercase">Nenhum favorito ainda</p>
          <p className="mt-2 text-sm text-muted-foreground">Toque no coração dos produtos para salvá-los aqui.</p>
          <Button asChild variant="hero" size="lg" className="mt-6">
            <Link to="/loja">Explorar a loja</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {loaded.map((p) => (
            <ProductCard key={p.node.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
