import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Heart, Menu, Search, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { CartDrawer } from "./CartDrawer";
import markAsset from "@/assets/brand/gringastore-mark.png.asset.json";
import wordmarkAsset from "@/assets/brand/gringastore-wordmark.png.asset.json";

const nav = [
  { label: "Lançamentos", search: { ordem: "lancamentos" as const } },
  { label: "Roupas", search: { categoria: "roupas" as const } },
  { label: "Calçados", search: { categoria: "calcados" as const } },
  { label: "Mais vendidos", search: { ordem: "populares" as const } },
  { label: "Ofertas", search: { oferta: true } },
];

function SearchForm({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const navigate = useNavigate();
  const current = useRouterState({ select: (s) => (s.location.search as { q?: string }).q ?? "" });
  const [value, setValue] = useState(current);
  useEffect(() => setValue(current), [current]);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/loja", search: { q: value.trim() || undefined } });
    onDone?.();
  };
  return (
    <form onSubmit={onSubmit} role="search" className="relative w-full">
      <label htmlFor="site-search" className="sr-only">
        Buscar produtos
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        id="site-search"
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar produtos, marcas..."
        className="h-10 w-full rounded-full border border-border bg-secondary/50 pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
      />
    </form>
  );
}

export function SiteHeader() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background">
      <div className="h-1 bg-flag" />
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
              <Menu className="!size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-border bg-background">
            <SheetTitle className="font-display text-2xl uppercase">Menu</SheetTitle>
            <nav className="mt-6 flex flex-col">
              {nav.map((item) => (
                <Link
                  key={item.label}
                  to="/loja"
                  search={item.search}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-border py-4 font-display text-2xl uppercase hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/sobre" onClick={() => setMenuOpen(false)} className="py-4 text-sm text-muted-foreground">
                Sobre nós
              </Link>
              <Link to="/contato" onClick={() => setMenuOpen(false)} className="py-1 text-sm text-muted-foreground">
                Contato
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Gringastore — início">
          <img src={markAsset.url} alt="" width={730} height={395} className="h-9 w-auto mix-blend-lighten" />
          <img
            src={wordmarkAsset.url}
            alt="Gringastore"
            width={1150}
            height={125}
            className="hidden h-5 w-auto mix-blend-lighten sm:block"
          />
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.label}
              to="/loja"
              search={item.search}
              className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden w-64 xl:block">
          <SearchForm />
        </div>

        <div className="ml-auto flex items-center gap-1 xl:ml-0">
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label="Buscar"
            onClick={() => setSearchOpen((v) => !v)}
          >
            {searchOpen ? <X className="!size-5" /> : <Search className="!size-5" />}
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Favoritos">
            <Link to="/favoritos">
              <Heart className="!size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label={user ? "Minha conta" : "Entrar"}>
            <Link to={user ? "/conta" : "/auth"}>
              <User className="!size-5" />
            </Link>
          </Button>
          <CartDrawer />
        </div>
      </div>
      {searchOpen && (
        <div className="border-t border-border/60 px-4 py-3 xl:hidden">
          <SearchForm autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}
