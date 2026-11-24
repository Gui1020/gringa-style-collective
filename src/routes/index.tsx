import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGrid } from "@/components/store/ProductGrid";
import { ProductRail } from "@/components/store/ProductRail";
import { Newsletter } from "@/components/store/Newsletter";
import { Reveal } from "@/components/store/Reveal";
import { Stars } from "@/components/store/Stars";
import { isOnSale, productsQueryOptions, recommendationsQueryOptions } from "@/lib/shopify";
import { latestReviewsQueryOptions } from "@/lib/reviews";
import {
  absoluteUrl,
  canonicalLink,
  jsonLdScript,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import heroAsset from "@/assets/hero-gringastore-garagem.jpg.asset.json";
import roupasAsset from "@/assets/roupas-editorial-masculino.jpg.asset.json";
import calcadosAsset from "@/assets/calcados-editorial-premium.jpg.asset.json";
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
      { property: "og:url", content: absoluteUrl("/") },
    ],
    links: [canonicalLink("/")],
    scripts: [jsonLdScript([organizationJsonLd(), websiteJsonLd()])],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(productsQueryOptions(NEW_ARRIVALS)),
      context.queryClient.ensureQueryData(productsQueryOptions(BEST_SELLERS)),
    ]),
  component: Index,
});

const NEW_ARRIVALS = { first: 50, sortKey: "CREATED_AT" as const, reverse: true };
const BEST_SELLERS = { first: 8, sortKey: "BEST_SELLING" as const, reverse: false };

const marquee = ["Nike", "Adidas", "Under Armour", "Levi's", "Calvin Klein", "Tommy Hilfiger"];

function Index() {
  const { data: latest } = useSuspenseQuery(productsQueryOptions(NEW_ARRIVALS));
  const { data: bestSellers } = useSuspenseQuery(productsQueryOptions(BEST_SELLERS));
  const deals = latest.filter(isOnSale);
  const { data: recommended = [] } = useQuery(recommendationsQueryOptions(bestSellers[0]?.node.id));
  const { data: reviews = [] } = useQuery(latestReviewsQueryOptions());

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroAsset.url}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          alt="Modelo de jaqueta de couro e tênis brancos em garagem escura com bandeira dos EUA"
          width={1920}
          height={1280}
          className="absolute inset-0 -z-10 h-full w-full animate-kenburns object-cover object-[center_30%] will-change-transform motion-reduce:animate-none"
        />
        <div className="absolute inset-0 -z-10 bg-side-fade max-md:hidden" />
        <div className="absolute inset-0 -z-10 bg-hero-fade" />
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-end px-4 pb-16 pt-40 sm:px-6 md:justify-center md:pb-24">
          <div className="mb-6 animate-rise">
            <div className="h-1 w-28 animate-flag-slide bg-flag-slide" />
          </div>
          <p className="animate-rise text-xs font-semibold uppercase tracking-[0.35em] text-primary [animation-delay:60ms]">
            As melhores marcas dos EUA
          </p>
          <h1 className="mt-4 animate-rise font-display text-[18vw] uppercase leading-[0.85] tracking-tight [animation-delay:120ms] md:text-[9rem]">
            Direto
            <br />
            dos <span className="animate-glow text-primary">EUA.</span>
          </h1>
          <p className="mt-6 max-w-md animate-rise text-lg text-muted-foreground [animation-delay:240ms]">
            Roupas e calçados originais das marcas americanas mais desejadas, reunidos em um só lugar.
          </p>
          <div className="mt-8 flex animate-rise flex-wrap gap-3 [animation-delay:360ms]">
            <Button asChild variant="hero" size="xl">
              <Link to="/loja">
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
        <Reveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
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
        </Reveal>
      </section>

      {latest.length === 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <h2 className="mb-10 font-display text-5xl uppercase md:text-7xl">Destaques</h2>
          <ProductGrid products={[]} />
        </section>
      ) : (
        <ProductRail kicker="Acabou de chegar" title="Lançamentos" products={latest} moreSearch={{ ordem: "lancamentos" }} />
      )}

      {/* Categorias */}
      <section>
        <Reveal className="mx-auto grid max-w-7xl gap-6 px-4 pb-24 sm:px-6 md:grid-cols-2">
        {[
          { label: "Roupas", categoria: "roupas" as const, img: roupasAsset.url, alt: "Moda masculina com jaqueta preta, camiseta branca e jeans em cenário sofisticado", sub: "Moletons, camisetas, jeans" },
          { label: "Calçados", categoria: "calcados" as const, img: calcadosAsset.url, alt: "Tênis masculinos brancos sobre blocos de concreto em cenário sofisticado", sub: "Tênis, botas e mais" },
        ].map((c) => (
          <Link
            key={c.label}
            to="/loja"
            search={{ categoria: c.categoria }}
            aria-label={`Explorar ${c.label.toLowerCase()}`}
            className="group relative block aspect-[4/5] overflow-hidden outline-none transition-transform duration-500 ease-out hover:z-10 hover:-translate-y-3 hover:scale-[1.03] focus-visible:z-10 focus-visible:-translate-y-3 focus-visible:scale-[1.03] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none md:aspect-[4/4.5]"
          >
            <img
              src={c.img}
              alt={c.alt}
              loading="lazy"
              width={1200}
              height={1504}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transition-none motion-reduce:transform-none"
            />
            <div className="absolute inset-0 bg-hero-fade" />
            <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 p-5 sm:p-8">
              <div>
                <p className="text-sm text-muted-foreground">{c.sub}</p>
                <h3 className="font-display text-5xl uppercase sm:text-6xl lg:text-8xl">{c.label}</h3>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 motion-reduce:transition-none">Explorar</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:-rotate-45 group-hover:scale-110 group-focus-visible:-rotate-45 group-focus-visible:scale-110 motion-reduce:transition-none motion-reduce:transform-none sm:h-14 sm:w-14">
                  <ArrowRight />
                </span>
              </div>
            </div>
          </Link>
        ))}
        </Reveal>
      </section>

      <Reveal>
        <ProductRail kicker="Os queridinhos" title="Mais vendidos" products={bestSellers} moreSearch={{ ordem: "populares" }} />
      </Reveal>
      <Reveal>
        <ProductRail kicker="Preço de gringo" title="Ofertas especiais" products={deals} moreSearch={{ oferta: true }} />
      </Reveal>
      <Reveal>
        <ProductRail kicker="Selecionados para você" title="Recomendados" products={recommended} />
      </Reveal>

      {/* Avaliações */}
      <section className="border-y border-border bg-card">
        <Reveal className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Quem comprou, aprovou</p>
          <h2 className="mt-2 font-display text-5xl uppercase md:text-6xl">Avaliações de clientes</h2>
          {reviews.length === 0 ? (
            <p className="mt-8 border border-dashed border-border p-8 text-center text-muted-foreground">
              Ainda não há avaliações. Compre, avalie e ajude outros clientes a escolher.
            </p>
          ) : (
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id} className="border border-border bg-background p-6">
                  <Stars value={r.rating} />
                  <p className="mt-3 text-sm leading-relaxed">“{r.comment}”</p>
                  <p className="mt-4 text-xs text-muted-foreground">
                    {r.author_name} ·{" "}
                    <Link to="/product/$handle" params={{ handle: r.product_handle }} className="hover:text-primary">
                      {r.product_title}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </section>

      {/* Newsletter */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-1 bg-flag" />
        <Reveal className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-20 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-5xl uppercase md:text-6xl">
              Fique por dentro <span className="text-primary">primeiro</span>
            </h2>
            <p className="mt-2 text-muted-foreground">Lançamentos, ofertas e cupons exclusivos no seu e-mail.</p>
          </div>
          <Newsletter />
        </Reveal>
      </section>
    </>
  );
}
