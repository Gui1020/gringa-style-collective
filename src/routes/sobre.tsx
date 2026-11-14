import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/store/PageHeader";
import { Prose } from "@/components/store/Prose";
import marcasAsset from "@/assets/brand/gringastore-marcas.png.asset.json";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre nós — Gringastore" },
      { name: "description", content: "Conheça a Gringastore: as melhores marcas dos EUA em roupas e calçados, reunidas em um só lugar." },
      { property: "og:title", content: "Sobre a Gringastore" },
      { property: "og:description", content: "As melhores marcas dos EUA em roupas e calçados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Sobre nós" title="Estilo direto dos EUA" />
      <Prose>
        <p>
          A <strong>Gringastore</strong> nasceu para aproximar você das marcas americanas mais desejadas. Reunimos
          roupas e calçados de marcas como Nike, Adidas, Under Armour, Levi&apos;s, Calvin Klein e Tommy Hilfiger em
          uma experiência de compra simples, rápida e segura.
        </p>
        <h2>O que nos move</h2>
        <ul>
          <li>Produtos originais, escolhidos a dedo.</li>
          <li>Atendimento próximo, inclusive pelo WhatsApp.</li>
          <li>Compra segura do carrinho à entrega.</li>
        </ul>
      </Prose>
      <img src={marcasAsset.url} alt="Marcas vendidas na Gringastore" width={1155} height={125} loading="lazy" className="mt-14 w-full max-w-4xl mix-blend-lighten" />
      <Button asChild variant="hero" size="xl" className="mt-14">
        <Link to="/loja">Conheça a loja</Link>
      </Button>
    </section>
  );
}
