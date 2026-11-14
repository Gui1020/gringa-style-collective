import { Link } from "@tanstack/react-router";
import { CartDrawer } from "./CartDrawer";

const nav = [
  { label: "Loja", categoria: "todos" as const },
  { label: "Roupas", categoria: "roupas" as const },
  { label: "Calçados", categoria: "calcados" as const },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="font-display text-2xl uppercase tracking-wide">
          Gringa<span className="text-primary">store</span>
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
