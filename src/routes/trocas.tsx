import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/store/PageHeader";
import { Prose } from "@/components/store/Prose";

export const Route = createFileRoute("/trocas")({
  head: () => ({
    meta: [
      { title: "Trocas e devoluções — Gringastore" },
      { name: "description", content: "Como trocar ou devolver um produto comprado na Gringastore." },
      { property: "og:title", content: "Trocas e devoluções — Gringastore" },
      { property: "og:description", content: "Como trocar ou devolver um produto." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Returns,
});

function Returns() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Ajuda" title="Trocas e devoluções" />
      <Prose>
        <h2>Direito de arrependimento</h2>
        <p>
          Para compras feitas pela internet, você pode desistir em até <strong>7 dias corridos</strong> após o
          recebimento, conforme o artigo 49 do Código de Defesa do Consumidor. Nesse caso, o valor pago é devolvido
          integralmente.
        </p>
        <h2>Condições</h2>
        <ul>
          <li>O produto deve estar sem sinais de uso, com etiquetas e na embalagem original.</li>
          <li>Produtos com defeito podem ser trocados dentro dos prazos legais de garantia.</li>
        </ul>
        <h2>Como solicitar</h2>
        <p>
          Fale com a gente pelo WhatsApp ou pela página de <Link to="/contato">contato</Link> informando o número do
          pedido e o motivo. Nós enviamos as instruções de envio.
        </p>
      </Prose>
    </section>
  );
}
