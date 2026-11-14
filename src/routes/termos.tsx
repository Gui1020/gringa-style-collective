import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/store/PageHeader";
import { Prose } from "@/components/store/Prose";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos de uso — Gringastore" },
      { name: "description", content: "Condições de uso do site e de compra na Gringastore." },
      { property: "og:title", content: "Termos de uso — Gringastore" },
      { property: "og:description", content: "Condições de uso do site e de compra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Terms,
});

function Terms() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Institucional" title="Termos de uso" />
      <Prose>
        <p>Ao usar o site da Gringastore, você concorda com as condições abaixo.</p>
        <h2>Compras</h2>
        <ul>
          <li>Preços e disponibilidade podem mudar sem aviso, até a confirmação do pedido.</li>
          <li>O pedido é confirmado após a aprovação do pagamento.</li>
          <li>Frete e prazo são informados na finalização da compra.</li>
        </ul>
        <h2>Conta</h2>
        <p>Você é responsável por manter sua senha em segurança e por manter seus dados atualizados.</p>
        <h2>Avaliações</h2>
        <p>Avaliações devem ser verdadeiras e respeitosas. Podemos remover conteúdos ofensivos ou enganosos.</p>
        <h2>Trocas e privacidade</h2>
        <p>
          Veja a <Link to="/trocas">política de trocas</Link> e a <Link to="/privacidade">política de privacidade</Link>.
        </p>
      </Prose>
    </section>
  );
}
