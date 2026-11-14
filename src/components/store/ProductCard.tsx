import { Link } from "@tanstack/react-router";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isOnSale, type ShopifyProduct } from "@/lib/shopify";
import { FavoriteButton } from "./FavoriteButton";
import { Price } from "./Price";
import { useCartStore } from "@/stores/cartStore";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const setOpen = useCartStore((s) => s.setOpen);
  const { node } = product;
  const variants = node.variants.edges;
  const firstVariant = variants[0]?.node;
  const hasChoices = variants.length > 1;
  const image = node.images.edges[0]?.node;
  const hoverImage = node.images.edges[1]?.node;
  const soldOut = !variants.some((v) => v.node.availableForSale);
  const onSale = isOnSale(product);
  const compareAt = firstVariant?.compareAtPrice ?? null;

  const handleAdd = async () => {
    if (!firstVariant) return;
    const ok = await addItem({
      product,
      variantId: firstVariant.id,
      variantTitle: firstVariant.title,
      price: firstVariant.price,
      quantity: 1,
      selectedOptions: firstVariant.selectedOptions || [],
    });
    if (ok) {
      toast.success("Adicionado à sacola", { description: node.title, position: "top-center" });
      setOpen(true);
    } else {
      toast.error("Não foi possível adicionar", { position: "top-center" });
    }
  };

  return (
    <article className="group relative flex flex-col transition-transform duration-500 ease-out hover:z-10 hover:-translate-y-3 hover:scale-[1.03] focus-within:z-10 focus-within:-translate-y-3 focus-within:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none">
      <Link
        to="/product/$handle"
        params={{ handle: node.handle }}
        className="relative block aspect-[4/5] overflow-hidden bg-card"
      >
        {image ? (
          <>
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 group-focus-within:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
            />
            {hoverImage && (
              <img
                src={hoverImage.url}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center font-display text-4xl uppercase text-muted-foreground/30">
            Gringa
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1">
          {soldOut && (
            <span className="bg-foreground px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-background">
              Esgotado
            </span>
          )}
          {!soldOut && onSale && (
            <span className="bg-primary px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
              Oferta
            </span>
          )}
        </div>
        <FavoriteButton handle={node.handle} className="absolute right-3 top-3" />
      </Link>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {node.vendor && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              {node.vendor}
            </p>
          )}
          <Link
            to="/product/$handle"
            params={{ handle: node.handle }}
            className="mt-1 block truncate font-semibold hover:underline"
          >
            {node.title}
          </Link>
          {node.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{node.description}</p>
          )}
          <div className="mt-2">
            <Price price={firstVariant?.price ?? node.priceRange.minVariantPrice} compareAt={compareAt} />
          </div>
        </div>
        {hasChoices ? (
          <Button asChild variant="frame" size="sm" className="shrink-0 text-xs">
            <Link to="/product/$handle" params={{ handle: node.handle }}>
              Escolher
            </Link>
          </Button>
        ) : (
          <Button
            variant="hero"
            size="icon"
            className="h-10 w-10 shrink-0"
            aria-label="Adicionar à sacola"
            disabled={isLoading || !firstVariant || soldOut}
            onClick={handleAdd}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Plus />}
          </Button>
        )}
      </div>
    </article>
  );
}
