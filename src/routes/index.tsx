import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/store/ProductGrid";
import { productsQueryOptions } from "@/lib/shopify";
import heroImg from "@/assets/hero-gringa-usa.jpg";
import roupasImg from "@/assets/categoria-roupas.jpg";
import calcadosImg from "@/assets/categoria-calcados-usa.jpg";
import marcasAsset from "@/assets/brand/gringastore-marcas.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gringastore — As melhores marcas dos EUA" },
      {
        name: "description",
        content:
          "Gringastore: roupas e calçados originais das melhores marcas dos EUA — Nike, Adidas, Levi's, Tommy e mais.",
      },
      { property: "og:title", content: "Gringastore — As melhores marcas dos EUA" },
      {
        property: "og:description",
        content: "Roupas e calçados originais das melhores marcas dos EUA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions(8)),
  component: Index,
});

const marquee = ["Nike", "Adidas", "Under Armour", "Levi's", "Calvin Klein", "Tommy Hilfiger"];

function Index() {
  const { data: products } = useSuspenseQuery(productsQueryOptions(8));

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImg}
          alt="Modelo vestindo jaqueta, calça cargo e tênis"
          width={1280}
          height={1600}
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_20%] md:left-auto md:w-3/5"
        />
        <div className="absolute inset-0 -z-10 bg-side-fade max-md:hidden" />
        <div className="absolute inset-0 -z-10 bg-hero-fade" />
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-end px-4 pb-16 pt-40 sm:px-6 md:justify-center md:pb-24">
          <p className="animate-rise text-xs font-semibold uppercase tracking-[0.35em] text-primary">
            As melhores marcas dos EUA
          </p>
          <h1 className="mt-4 animate-rise font-display text-[18vw] uppercase leading-[0.85] tracking-tight [animation-delay:120ms] md:text-[9rem]">
            Direto
            <br />
            dos <span className="text-primary">EUA.</span>
          </h1>
          <p className="mt-6 max-w-md animate-rise text-lg text-muted-foreground [animation-delay:240ms]">
            Roupas e calçados originais das marcas americanas mais desejadas, reunidos em um só lugar.
          </p>
          <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:360ms]">
            <Button asChild variant="hero" size="xl">
              <Link to="/loja" search={{ categoria: "todos" }}>
                Comprar agora <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="frame" size="xl">
              <Link to="/loja" search={{ categoria: "calcados" }}>
                Ver calçados
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-border bg-primary py-4 text-primary-foreground">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {marquee.map((word) => (
                <span key={word} className="flex items-center font-display text-3xl uppercase">
                  <span className="px-8">{word}</span>
                  <span>★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Marcas */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
            Marcas que você encontra aqui
          </p>
          <img
            src={marcasAsset.url}
            alt="Nike, Adidas, Under Armour, Levi's, Calvin Klein e Tommy Hilfiger"
            width={1155}
            height={125}
            loading="lazy"
            className="mx-auto w-full max-w-4xl mix-blend-lighten"
          />
        </div>
      </section>

      {/* Destaques */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              Acabou de chegar
            </p>
            <h2 className="mt-2 font-display text-5xl uppercase md:text-7xl">Destaques</h2>
          </div>
          <Link
            to="/loja"
            search={{ categoria: "todos" }}
            className="hidden items-center gap-2 text-sm font-semibold uppercase tracking-widest hover:text-primary sm:flex"
          >
            Ver tudo <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ProductGrid products={products} />
      </section>

      {/* Categorias */}
      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-24 sm:px-6 md:grid-cols-2">
        {[
          { label: "Roupas", categoria: "roupas" as const, img: roupasImg, sub: "Moletons, camisetas, jeans" },
          { label: "Calçados", categoria: "calcados" as const, img: calcadosImg, sub: "Tênis, botas e mais" },
        ].map((c) => (
          <Link
            key={c.label}
            to="/loja"
            search={{ categoria: c.categoria }}
            className="group relative block aspect-[4/5] overflow-hidden md:aspect-[4/4.5]"
          >
            <img
              src={c.img}
              alt={c.label}
              loading="lazy"
              width={1200}
              height={1504}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-hero-fade" />
            <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-8">
              <div>
                <p className="text-sm text-muted-foreground">{c.sub}</p>
                <h3 className="font-display text-6xl uppercase md:text-8xl">{c.label}</h3>
              </div>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:-rotate-45">
                <ArrowRight />
              </span>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
