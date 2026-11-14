import { useState, type FormEvent } from "react";
import { ArrowUpRight, Loader2, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

/** Coupon field, subtotal, discount and total — values come from the Shopify cart. */
export function CartSummaryBox({ onCheckout }: { onCheckout?: () => void }) {
  const { items, summary, isLoading, isSyncing, applyDiscount, removeDiscount, getCheckoutUrl } = useCartStore();
  const [code, setCode] = useState("");
  const [applying, setApplying] = useState(false);

  const currency = items[0]?.price.currencyCode ?? "BRL";
  const localSubtotal = items.reduce((s, i) => s + parseFloat(i.price.amount) * i.quantity, 0);
  const subtotal = summary ? parseFloat(summary.cost.subtotalAmount.amount) : localSubtotal;
  const total = summary ? parseFloat(summary.cost.totalAmount.amount) : localSubtotal;
  const discount = Math.max(0, subtotal - total);
  const codes = summary?.discountCodes.filter((d) => d.applicable) ?? [];

  const onApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setApplying(true);
    const res = await applyDiscount(code);
    setApplying(false);
    if (res.ok) {
      toast.success(res.message, { position: "top-center" });
      setCode("");
    } else toast.error(res.message, { position: "top-center" });
  };

  const checkout = () => {
    const url = getCheckoutUrl();
    if (url) {
      window.open(url, "_blank");
      onCheckout?.();
    }
  };

  const money = (n: number) => formatPrice({ amount: String(n), currencyCode: currency });

  return (
    <div className="space-y-4">
      <form onSubmit={onApply} className="flex gap-2">
        <label htmlFor="coupon" className="sr-only">Cupom de desconto</label>
        <Input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Cupom de desconto"
          className="h-10 rounded-none uppercase"
          maxLength={40}
        />
        <Button type="submit" variant="frame" className="h-10" disabled={applying || !code.trim()}>
          {applying ? <Loader2 className="animate-spin" /> : "Aplicar"}
        </Button>
      </form>
      {codes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {codes.map((d) => (
            <span key={d.code} className="inline-flex items-center gap-1.5 bg-secondary px-2 py-1 text-xs font-semibold">
              <Tag className="h-3 w-3 text-primary" /> {d.code}
              <button type="button" aria-label={`Remover cupom ${d.code}`} onClick={() => removeDiscount(d.code)}>
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{money(subtotal)}</dd></div>
        {discount > 0 && (
          <div className="flex justify-between text-primary"><dt>Descontos</dt><dd>-{money(discount)}</dd></div>
        )}
        <div className="flex justify-between"><dt className="text-muted-foreground">Frete</dt><dd className="text-muted-foreground">Calculado pelo CEP no checkout</dd></div>
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <dt className="text-sm uppercase tracking-widest text-muted-foreground">Total</dt>
          <dd className="font-display text-3xl">{money(total)}</dd>
        </div>
      </dl>
      <Button onClick={checkout} variant="hero" size="xl" className="w-full" disabled={items.length === 0 || isLoading || isSyncing}>
        {isLoading || isSyncing ? <Loader2 className="animate-spin" /> : <>Finalizar compra <ArrowUpRight /></>}
      </Button>
      <p className="text-center text-xs text-muted-foreground">PIX, cartão ou boleto · ambiente seguro</p>
    </div>
  );
}
