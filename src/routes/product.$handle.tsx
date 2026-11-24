import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, CreditCard, Loader2, Minus, Plus, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/store/FavoriteButton";
import { Price } from "@/components/store/Price";
import { ProductGallery } from "@/components/store/ProductGallery";
import { ProductRail } from "@/components/store/ProductRail";
import { ProductReviews } from "@/components/store/ProductReviews";
import { Stars } from "@/components/store/Stars";
import { productQueryOptions, recommendationsQueryOptions, getCategoria } from "@/lib/shopify";
import { averageRating, productReviewsQueryOptions } from "@/lib/reviews";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalLink,
  jsonLdScript,
  productJsonLd,
} from "@/lib/seo";
import { useCartStore } from "@/stores/cartStore";
import { cn } from "@/lib/utils";
import { SizeGuide } from "@/components/store/SizeGuide";
import { isSizeOptionName } from "@/lib/size-guide";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQueryOptions(params.handle));
    if (!product) throw notFound();
    const reviews = await context.queryClient
      .fetchQuery(productReviewsQueryOptions(params.handle))
      .catch(() => []);
    const path = `/product/${params.handle}`;
    return {
      title: product.node.title,
      description: product.node.description,
      image: product.node.images.edges[0]?.node.url,
      vendor: product.node.vendor,
      path,
      jsonLd: productJsonLd({ product, path, reviews }),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Produto não encontrado — Gringastore" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} — Gringastore`;
    const description = loaderData.description?.slice(0, 160) || "Produto original na Gringastore.";
    const crumbs = [
      { name: "Início", path: "/" },
      { name: "Loja", path: "/loja" },
      ...(loaderData.vendor
        ? [{ name: loaderData.vendor, path: `/loja?marca=${encodeURIComponent(loaderData.vendor)}` }]
        : []),
      { name: loaderData.title, path: loaderData.path },
    ];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:url", content: absoluteUrl(loaderData.path) },
        ...(loaderData.image
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []),
      ],
      links: [canonicalLink(loaderData.path)],
      scripts: [jsonLdScript(loaderData.jsonLd), jsonLdScript(breadcrumbJsonLd(crumbs))],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-7xl px-4 py-32 text-center sm:px-6">
      <h1 className="font-display text-5xl uppercase">Produto não encontrado</h1>
      <Button asChild variant="hero" size="lg" className="mt-8">
        <Link to="/loja">Voltar para a loja</Link>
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
  const { data: related = [] } = useQuery(recommendationsQueryOptions(node.id));
  const { data: reviews = [] } = useQuery(productReviewsQueryOptions(handle));

  const realOptions = node.options.filter((o) => !(o.values.length === 1 && o.values[0] === "Default Title"));
  const hasSizeOption = realOptions.some((o) => isSizeOptionName(o.name));
  const categoria = getCategoria(product);
  const firstAvailable =
    node.variants.edges.find((v) => v.node.availableForSale)?.node ?? node.variants.edges[0]?.node;
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries((firstAvailable?.selectedOptions ?? []).map((o) => [o.name, o.value])),
  );
  const [quantity, setQuantity] = useState(1);
  const images = node.images.edges.map((e) => e.node);
  const [activeImage, setActiveImage] = useState(0);

  const variant = useMemo(
    () => node.variants.edges.find((v) => v.node.selectedOptions.every((o) => selected[o.name] === o.value))?.node,
    [node.variants.edges, selected],
  );

  // Is a given option value purchasable with the other current selections?
  const isValueAvailable = (optionName: string, value: string) =>
    node.variants.edges.some(
      (v) =>
        v.node.availableForSale &&
        v.node.selectedOptions.every((o) => (o.name === optionName ? o.value === value : selected[o.name] === o.value)),
    );

  const selectValue = (name: string, value: string) => {
    setSelected((s) => ({ ...s, [name]: value }));
    const match = node.variants.edges.find((v) =>
      v.node.selectedOptions.every((o) => (o.name === name ? o.value === value : selected[o.name] === o.value)),
    );
    const idx = match?.node.image ? images.findIndex((i) => i.url === match.node.image!.url) : -1;
    if (idx >= 0) setActiveImage(idx);
  };

  const price = variant?.price ?? node.priceRange.minVariantPrice;
  const available = !!variant?.availableForSale;

  const add = async () => {
    if (!variant) return false;
    return addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity,
      selectedOptions: variant.selectedOptions || [],
    });
  };

  const handleAdd = async () => {
    if (await add()) {
      toast.success("Adicionado à sacola", { description: node.title, position: "top-center" });
      setOpen(true);
    } else toast.error("Não foi possível adicionar", { position: "top-center" });
  };

  const handleBuyNow = async () => {
    if (await add()) {
      const url = useCartStore.getState().checkoutUrl;
      if (url) window.open(url, "_blank");
    } else toast.error("Não foi possível iniciar a compra", { position: "top-center" });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="Navegação" className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <Link to="/loja" className="inline-flex items-center gap-2 hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Loja
        </Link>
        {node.vendor && (
          <>
            <span>/</span>
            <Link to="/loja" search={{ marca: node.vendor }} className="hover:text-primary">{node.vendor}</Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <ProductGallery images={images} title={node.title} active={activeImage} onActive={setActiveImage} />

        <div className="md:sticky md:top-28 md:self-start">
          <div className="flex items-start justify-between gap-4">
            <div>
              {node.vendor && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{node.vendor}</p>}
              <h1 className="mt-2 font-display text-5xl uppercase leading-none md:text-6xl">{node.title}</h1>
            </div>
            <FavoriteButton handle={node.handle} className="h-11 w-11 shrink-0 border border-border" />
          </div>

          <a href="#avaliacoes" className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <Stars value={averageRating(reviews)} />
            {reviews.length > 0 ? `${reviews.length} ${reviews.length === 1 ? "avaliação" : "avaliações"}` : "Sem avaliações"}
          </a>

          <div className="mt-5">
            <Price price={price} compareAt={variant?.compareAtPrice} size="lg" />
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <CreditCard className="h-4 w-4" /> Pague com PIX, cartão (com parcelamento) ou boleto na finalização
            </p>
          </div>

          <p className={cn("mt-4 text-sm font-semibold", available ? "text-foreground" : "text-destructive")}>
            {variant ? (available ? "● Em estoque" : "● Esgotado nesta opção") : "● Combinação indisponível"}
          </p>

          {realOptions.map((option) => (
            <div key={option.name} className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {option.name}: <span className="text-foreground">{selected[option.name]}</span>
                </p>
                {isSizeOptionName(option.name) && <SizeGuide categoria={categoria} />}
              </div>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const active = selected[option.name] === value;
                  const ok = isValueAvailable(option.name, value);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectValue(option.name, value)}
                      className={cn(
                        "min-w-12 border px-4 py-2.5 text-sm font-semibold transition-colors",
                        active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground",
                        !ok && !active && "text-muted-foreground line-through opacity-60",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {!hasSizeOption && (
            <div className="mt-5">
              <SizeGuide categoria={categoria} />
            </div>
          )}

          <div className="mt-8 flex items-center gap-3">
            <div className="flex h-14 items-center border border-border">
              <Button variant="ghost" size="icon" className="h-14 w-12 rounded-none" aria-label="Diminuir quantidade" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                <Minus />
              </Button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
              <Button variant="ghost" size="icon" className="h-14 w-12 rounded-none" aria-label="Aumentar quantidade" onClick={() => setQuantity((q) => Math.min(20, q + 1))}>
                <Plus />
              </Button>
            </div>
            <Button variant="frame" size="xl" className="flex-1" disabled={isLoading || !available} onClick={handleAdd}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Adicionar à sacola"}
            </Button>
          </div>
          <Button variant="hero" size="xl" className="mt-3 w-full" disabled={isLoading || !available} onClick={handleBuyNow}>
            {available ? "Comprar agora" : "Indisponível"}
          </Button>

          <ul className="mt-8 space-y-3 border-y border-border py-6 text-sm text-muted-foreground">
            <li className="flex gap-3"><Truck className="h-5 w-5 shrink-0 text-primary" /> Frete e prazo calculados pelo seu CEP na finalização da compra.</li>
            <li className="flex gap-3"><RotateCcw className="h-5 w-5 shrink-0 text-primary" /> Até 7 dias após o recebimento para desistir da compra. <Link to="/trocas" className="underline hover:text-foreground">Ver política</Link></li>
            <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" /> Pagamento seguro — os dados do cartão não passam pela loja.</li>
          </ul>

          {node.description && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Detalhes</p>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{node.description}</p>
            </div>
          )}
        </div>
      </div>

      <ProductReviews handle={node.handle} title={node.title} />
      <div className="-mx-4 sm:-mx-6">
        <ProductRail kicker="Combina com você" title="Relacionados" products={related.filter((p) => p.node.id !== node.id)} />
      </div>
    </section>
  );
}
