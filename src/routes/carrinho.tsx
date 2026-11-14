import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartSummaryBox } from "@/components/store/CartSummaryBox";
import { PageHeader } from "@/components/store/PageHeader";
import { formatPrice } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/carrinho")({
  head: () => ({
    meta: [
      { title: "Carrinho — Gringastore" },
      { name: "description", content: "Revise os produtos, aplique cupons e finalize sua compra na Gringastore." },
      { property: "og:title", content: "Carrinho — Gringastore" },
      { property: "og:description", content: "Revise e finalize sua compra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, updateQuantity, removeItem, isLoading } = useCartStore();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Sua compra" title="Carrinho" />
      {items.length === 0 ? (
        <div className="border border-dashed border-border py-24 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 font-display text-3xl uppercase">Seu carrinho está vazio</p>
          <Button asChild variant="hero" size="lg" className="mt-6">
            <Link to="/loja">Ir para a loja</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <p className="mb-4 text-sm text-muted-foreground">{count} {count === 1 ? "item" : "itens"}</p>
            <ul className="divide-y divide-border border-y border-border">
              {items.map((item) => {
                const img = item.product.node.images?.edges?.[0]?.node;
                const opts = item.selectedOptions.filter((o) => o.value !== "Default Title");
                return (
                  <li key={item.variantId} className="flex gap-5 py-6">
                    <Link to="/product/$handle" params={{ handle: item.product.node.handle }} className="h-32 w-24 shrink-0 overflow-hidden bg-card sm:h-40 sm:w-32">
                      {img && <img src={img.url} alt={item.product.node.title} className="h-full w-full object-cover" />}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">{item.product.node.vendor}</p>
                      <Link to="/product/$handle" params={{ handle: item.product.node.handle }} className="font-semibold hover:underline">
                        {item.product.node.title}
                      </Link>
                      {opts.length > 0 && (
                        <p className="text-sm text-muted-foreground">{opts.map((o) => `${o.name}: ${o.value}`).join(" · ")}</p>
                      )}
                      <p className="mt-1 text-sm text-muted-foreground">{formatPrice(item.price)} cada</p>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <div className="flex items-center border border-border">
                          <Button variant="ghost" size="icon" className="rounded-none" aria-label="Diminuir" disabled={isLoading} onClick={() => updateQuantity(item.variantId, item.quantity - 1)}>
                            <Minus />
                          </Button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="rounded-none" aria-label="Aumentar" disabled={isLoading} onClick={() => updateQuantity(item.variantId, item.quantity + 1)}>
                            <Plus />
                          </Button>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-display text-xl">
                            {formatPrice({ amount: String(parseFloat(item.price.amount) * item.quantity), currencyCode: item.price.currencyCode })}
                          </span>
                          <button type="button" aria-label="Remover" disabled={isLoading} onClick={() => removeItem(item.variantId)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <aside className="h-fit border border-border bg-card p-6 lg:sticky lg:top-28">
            <h2 className="mb-4 font-display text-2xl uppercase">Resumo</h2>
            <CartSummaryBox />
          </aside>
        </div>
      )}
    </section>
  );
}
