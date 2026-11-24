import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Heart, Menu, Search, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { CartDrawer } from "./CartDrawer";
import { cn } from "@/lib/utils";
import { getCategoria, productsQueryOptions, type Categoria } from "@/lib/shopify";
import { hasActiveFilters, type CatalogFilters } from "@/lib/catalog";
import { whatsappLink, WHATSAPP_DISPLAY } from "@/lib/site";
import markAsset from "@/assets/brand/gringastore-mark.png.asset.json";
import wordmarkAsset from "@/assets/brand/gringastore-wordmark.png.asset.json";

type ShoeOrClothes = Exclude<Categoria, "todos">;

interface NavItem {
  label: string;
  search: CatalogFilters;
  isActive: (f: CatalogFilters) => boolean;
  panelFor?: ShoeOrClothes;
}

const nav: NavItem[] = [
  {
    label: "Lançamentos",
    search: { ordem: "lancamentos" },
    isActive: (f) => !hasActiveFilters(f) && (f.ordem === undefined || f.ordem === "lancamentos"),
  },
  {
    label: "Roupas",
    search: { categoria: "roupas" },
    isActive: (f) => f.categoria === "roupas",
    panelFor: "roupas",
  },
  {
    label: "Calçados",
    search: { categoria: "calcados" },
    isActive: (f) => f.categoria === "calcados",
    panelFor: "calcados",
  },
  {
    label: "Mais vendidos",
    search: { ordem: "populares" },
    isActive: (f) => f.ordem === "populares",
  },
  {
    label: "Ofertas",
    search: { oferta: true },
    isActive: (f) => f.oferta === true,
  },
];

/** Brands promised by the logo — shown as a decorative marquee at the very top. */
const MARQUEE_BRANDS = ["Nike", "Adidas", "Under Armour", "Levi's", "Calvin Klein", "Tommy Hilfiger"];

/** Same query key the store page uses by default, so no extra request there. */
const CATALOG_QUERY = { first: 250, sortKey: "CREATED_AT" as const, reverse: true };

function useScrolled(threshold = 14) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

function SearchForm({
  onDone,
  autoFocus,
  inputId,
  inputRef,
  showShortcut,
}: {
  onDone?: () => void;
  autoFocus?: boolean;
  inputId: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  showShortcut?: boolean;
}) {
  const navigate = useNavigate();
  const current = useRouterState({ select: (s) => (s.location.search as { q?: string }).q ?? "" });
  const [value, setValue] = useState(current);
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => setValue(current), [current]);
  useEffect(() => {
    setShortcut(/mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent) ? "⌘K" : "Ctrl K");
  }, []);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ to: "/loja", search: { q: value.trim() || undefined } });
    onDone?.();
  };
  return (
    <form onSubmit={onSubmit} role="search" className="group relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Buscar produtos
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
      <input
        id={inputId}
        ref={inputRef}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar produtos, marcas..."
        className={cn(
          "h-10 w-full rounded-full border border-border bg-secondary/50 pl-10 text-sm outline-none",
          "transition-all duration-300 placeholder:text-muted-foreground",
          "focus:border-primary focus:bg-secondary focus:ring-2 focus:ring-primary/25",
          showShortcut ? "pr-16" : "pr-4",
        )}
      />
      {showShortcut && (
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 py-0.5 font-sans text-[10px] font-bold tracking-wider text-muted-foreground">
          {shortcut}
        </kbd>
      )}
    </form>
  );
}

/** Thin strip at the very top: sliding flag line + brands passing by. Collapses when scrolling. */
function BrandStrip({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden border-b border-border/40 bg-secondary/25 transition-all duration-500 ease-out",
        collapsed ? "max-h-0 opacity-0" : "max-h-9 opacity-100",
      )}
    >
      <div className="flex h-9 items-center overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="flex w-max shrink-0 animate-marquee items-center">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {MARQUEE_BRANDS.map((brand) => (
                <span
                  key={brand}
                  className="flex items-center gap-5 pr-5 text-[10px] font-bold uppercase tracking-[0.32em] text-muted-foreground"
                >
                  {brand}
                  <span className="text-primary">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Desktop menu: highlights the active section and opens a brand panel for Roupas/Calçados. */
function DesktopNav({
  filters,
  onLoja,
  brandsByCategory,
}: {
  filters: CatalogFilters;
  onLoja: boolean;
  brandsByCategory: Map<ShoeOrClothes, { name: string; count: number }[]>;
}) {
  const [openLabel, setOpenLabel] = useState<string | null>(null);

  return (
    <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex xl:gap-8" aria-label="Seções da loja">
      {nav.map((item) => {
        const active = onLoja && item.isActive(filters);
        const brands = item.panelFor ? (brandsByCategory.get(item.panelFor) ?? []) : [];
        return (
          <div
            key={item.label}
            className="relative"
            onMouseEnter={() => item.panelFor && setOpenLabel(item.label)}
            onMouseLeave={() => setOpenLabel(null)}
            onFocus={() => item.panelFor && setOpenLabel(item.label)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenLabel(null);
            }}
          >
            <Link
              to="/loja"
              search={item.search}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative block whitespace-nowrap py-2 text-[11px] font-bold uppercase tracking-[0.18em]",
                "transition-colors duration-200",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute -bottom-0.5 left-0 h-[2px] w-full origin-left bg-primary",
                  "transition-transform duration-300 ease-out",
                  active ? "scale-x-100 shadow-glow" : "scale-x-0 group-hover:scale-x-100",
                )}
              />
            </Link>

            {item.panelFor && openLabel === item.label && (
              <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 animate-page pt-3">
                <div className="border border-border bg-background/95 p-2 shadow-card backdrop-blur-xl">
                  <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.28em] text-muted-foreground">
                    Marcas em {item.label}
                  </p>
                  {brands.length > 0 ? (
                    <ul>
                      {brands.map((b) => (
                        <li key={b.name}>
                          <Link
                            to="/loja"
                            search={{ categoria: item.panelFor, marca: b.name }}
                            onClick={() => setOpenLabel(null)}
                            className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          >
                            <span>{b.name}</span>
                            <span className="text-[10px] font-bold tracking-wider text-primary">{b.count}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3 py-2 text-sm text-muted-foreground">Novas marcas chegando.</p>
                  )}
                  <Link
                    to="/loja"
                    search={{ categoria: item.panelFor }}
                    onClick={() => setOpenLabel(null)}
                    className="mt-1 flex items-center justify-between gap-2 border-t border-border px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary"
                  >
                    Ver tudo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function SiteHeader() {
  const { user } = useAuth();
  const scrolled = useScrolled();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const barInputRef = useRef<HTMLInputElement>(null);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const filters = useRouterState({ select: (s) => s.location.search as CatalogFilters });

  const { data: products } = useQuery(productsQueryOptions(CATALOG_QUERY));
  const brandsByCategory = useMemo(() => {
    const map = new Map<ShoeOrClothes, { name: string; count: number }[]>();
    for (const p of products ?? []) {
      const category = getCategoria(p);
      const vendor = p.node.vendor;
      if (!vendor) continue;
      const list = map.get(category) ?? [];
      const found = list.find((b) => b.name === vendor);
      if (found) found.count += 1;
      else list.push({ name: vendor, count: 1 });
      map.set(category, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.name.localeCompare(b.name));
    return map;
  }, [products]);

  // ⌘K / Ctrl+K focuses the search bar, or opens the compact search panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const el = barInputRef.current;
        if (el && el.offsetParent !== null) {
          el.focus();
          el.select();
        } else {
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled
          ? "border-b border-border/70 bg-background/85 shadow-card backdrop-blur-xl"
          : "border-b border-border/40 bg-background/95 backdrop-blur-sm",
      )}
    >
      <div className="h-[3px] animate-flag-slide bg-flag-slide" />
      <BrandStrip collapsed={scrolled} />

      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center gap-3 px-4 transition-[height] duration-300 sm:px-6",
          scrolled ? "h-14" : "h-16 sm:h-[70px]",
        )}
      >
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
              <Menu className="!size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex w-[86vw] max-w-sm flex-col border-border bg-background">
            <SheetTitle className="flex items-center gap-2 font-display text-2xl uppercase">
              <img src={markAsset.url} alt="" className="h-7 w-auto mix-blend-lighten" />
              Menu
            </SheetTitle>
            <nav className="mt-4 flex flex-col" aria-label="Menu principal">
              {nav.map((item, i) => (
                <Link
                  key={item.label}
                  to="/loja"
                  search={item.search}
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-center justify-between border-b border-border py-4"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-display text-[11px] text-primary">0{i + 1}</span>
                    <span className="font-display text-2xl uppercase text-foreground transition-colors group-hover:text-primary">
                      {item.label}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              ))}
              <Link to="/sobre" onClick={() => setMenuOpen(false)} className="py-3 text-sm text-muted-foreground">
                Sobre nós
              </Link>
              <Link to="/contato" onClick={() => setMenuOpen(false)} className="py-3 text-sm text-muted-foreground">
                Contato
              </Link>
            </nav>
            <div className="mt-auto border-t border-border pt-4">
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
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

        <DesktopNav filters={filters} onLoja={pathname === "/loja"} brandsByCategory={brandsByCategory} />

        <div className="ml-auto hidden w-72 xl:block 2xl:w-80">
          <SearchForm inputId="site-search" inputRef={barInputRef} showShortcut />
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
          <Button asChild variant="ghost" size="icon" aria-label="Favoritos" className="transition-transform hover:-translate-y-0.5">
            <Link to="/favoritos">
              <Heart className="!size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label={user ? "Minha conta" : "Entrar"} className="transition-transform hover:-translate-y-0.5">
            <Link to={user ? "/conta" : "/auth"}>
              <User className="!size-5" />
            </Link>
          </Button>
          <CartDrawer />
        </div>
      </div>

      {searchOpen && (
        <div
          className="border-t border-border/60 px-4 py-3 xl:hidden"
          onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
        >
          <SearchForm autoFocus inputId="site-search-mobile" onDone={() => setSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}
