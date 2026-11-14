import { formatPrice, getDiscountPercent, type Money } from "@/lib/shopify";
import { cn } from "@/lib/utils";

export function Price({
  price,
  compareAt,
  size = "md",
}: {
  price: Money;
  compareAt?: Money | null | undefined;
  size?: "md" | "lg";
}) {
  const off = getDiscountPercent(price, compareAt);
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className={cn("font-display tracking-wide", size === "lg" ? "text-4xl" : "text-xl", off && "text-primary")}>
        {formatPrice(price)}
      </span>
      {off && compareAt && (
        <>
          <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-lg" : "text-sm")}>
            {formatPrice(compareAt)}
          </span>
          <span className="bg-primary px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
            -{off}%
          </span>
        </>
      )}
    </div>
  );
}
