import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatPrice, productQueryOptions } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQueryOptions(params.handle));
    if (!product) throw notFound();
    return {
      title: product.node.title,
      description: product.node.description,
      image: product.node.images.edges[0]?.node.url,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Produto não encontrado — Gringastore" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} — Gringastore`;
    const description = loaderData.description?.slice(0, 160) || "Produto Gringastore";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData.image
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-32 text-center sm:px-6">
      <h1 className="font-display text-5xl uppercase">Produto não encontrado</h1>
      <Button asChild variant="hero" size="lg" className="mt-8">
        <Link to="/loja" search={{ categoria: "todos" }}>
          Voltar para a loja
        </Link>
      </Button>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data } = useSuspenseQuery(productQueryOptions(handle));
  const product = data!;
  const { node } = product;
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const setOpen = useCartStore((s) => s.setOpen);

  const realOptions = node.options.filter(
    (o) => !(o.values.length === 1 && o.values[0] === "Default Title"),
  );
  const firstAvailable =
    node.variants.edges.find((v) => v.node.availableForSale)?.node ?? node.variants.edges[0]?.node;
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries((firstAvailable?.selectedOptions ?? []).map((o) => [o.name, o.value])),
  );
  const [activeImage, setActiveImage] = useState(0);

  const variant = useMemo(
    () =>
      node.variants.edges.find((v) =>
        v.node.selectedOptions.every((o) => selected[o.name] === o.value),
      )?.node,
    [node.variants.edges, selected],
  );

  const images = node.images.edges;
  const price = variant?.price ?? node.priceRange.minVariantPrice;

  const handleAdd = async () => {
    if (!variant) return;
    const ok = await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions || [],
    });
    if (ok) {
      toast.success("Adicionado à sacola", { description: node.title, position: "top-center" });
      setOpen(true);
    } else {
      toast.error("Não foi possível adicionar", { position: "top-center" });
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link
        to="/loja"
        search={{ categoria: "todos" }}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Loja
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <div>
          <div className="aspect-[4/5] overflow-hidden bg-card">
            {images[activeImage] ? (
              <img
                src={images[activeImage].node.url}
                alt={images[activeImage].node.altText ?? node.title}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button
                  key={img.node.url}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "aspect-square overflow-hidden border-2",
                    i === activeImage ? "border-primary" : "border-transparent opacity-60",
                  )}
                >
                  <img src={img.node.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:sticky md:top-24 md:self-start">
          {node.vendor && (
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              {node.vendor}
            </p>
          )}
          <h1 className="mt-2 font-display text-5xl uppercase leading-none md:text-6xl">
            {node.title}
          </h1>
          <p className="mt-4 font-display text-3xl">{formatPrice(price)}</p>

          {realOptions.map((option) => (
            <div key={option.name} className="mt-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {option.name}: <span className="text-foreground">{selected[option.name]}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const active = selected[option.name] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSelected((s) => ({ ...s, [option.name]: value }))}
                      className={cn(
                        "min-w-12 border px-4 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-foreground",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <Button
            variant="hero"
            size="xl"
            className="mt-10 w-full"
            disabled={isLoading || !variant || !variant.availableForSale}
            onClick={handleAdd}
          >
            {isLoading ? (
              <Loader2 className="animate-spin" />
            ) : !variant ? (
              "Indisponível"
            ) : !variant.availableForSale ? (
              "Esgotado"
            ) : (
              "Adicionar à sacola"
            )}
          </Button>

          {node.description && (
            <div className="mt-10 border-t border-border pt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Detalhes
              </p>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                {node.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
