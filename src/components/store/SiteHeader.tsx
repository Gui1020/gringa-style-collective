import { Link } from "@tanstack/react-router";
import { CartDrawer } from "./CartDrawer";
import markAsset from "@/assets/brand/gringastore-mark.png.asset.json";
import wordmarkAsset from "@/assets/brand/gringastore-wordmark.png.asset.json";

const nav = [
  { label: "Loja", categoria: "todos" as const },
  { label: "Roupas", categoria: "roupas" as const },
  { label: "Calçados", categoria: "calcados" as const },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background">
      <div className="h-1 bg-flag" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2" aria-label="Gringastore — início">
          <img
            src={markAsset.url}
            alt=""
            width={730}
            height={395}
            className="h-9 w-auto mix-blend-lighten"
          />
          <img
            src={wordmarkAsset.url}
            alt="Gringastore"
            width={1150}
            height={125}
            className="hidden h-5 w-auto mix-blend-lighten sm:block"
          />
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <Link
              key={item.label}
              to="/loja"
              search={{ categoria: item.categoria }}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <CartDrawer />
      </div>
      <nav className="flex justify-center gap-6 border-t border-border/60 py-2 md:hidden">
        {nav.map((item) => (
          <Link
            key={item.label}
            to="/loja"
            search={{ categoria: item.categoria }}
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
