import { Heart } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({ handle, className }: { handle: string; className?: string }) {
  const { isFavorite, toggle, pending } = useFavorites();
  const active = isFavorite(handle);
  return (
    <button
      type="button"
      aria-label={active ? "Remover dos favoritos" : "Salvar nos favoritos"}
      aria-pressed={active}
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(handle);
      }}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur transition-colors hover:text-primary",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", active && "fill-primary text-primary")} />
    </button>
  );
}
