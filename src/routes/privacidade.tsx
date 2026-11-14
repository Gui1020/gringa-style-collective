import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/store/PageHeader";
import { Prose } from "@/components/store/Prose";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Política de privacidade — Gringastore" },
      { name: "description", content: "Como a Gringastore coleta, usa e protege seus dados pessoais, de acordo com a LGPD." },
      { property: "og:title", content: "Política de privacidade — Gringastore" },
      { property: "og:description", content: "Como protegemos seus dados, de acordo com a LGPD." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Institucional" title="Política de privacidade" />
      <Prose>
        <p>
          Esta política explica como a Gringastore trata seus dados pessoais, em conformidade com a Lei Geral de
          Proteção de Dados (Lei nº 13.709/2018 — LGPD).
        </p>
        <h2>Dados que coletamos</h2>
        <ul>
          <li>Cadastro: nome, e-mail, telefone e endereços de entrega que você informar.</li>
          <li>Compra: itens do carrinho e dados necessários para entrega e pagamento.</li>
          <li>Newsletter e contato: o e-mail e as mensagens que você nos enviar.</li>
        </ul>
        <h2>Pagamentos</h2>
        <p>
          Os pagamentos são processados em ambiente seguro de parceiros especializados. A Gringastore{" "}
          <strong>não armazena dados completos de cartão</strong>.
        </p>
        <h2>Para que usamos</h2>
        <ul>
          <li>Processar e entregar pedidos e prestar atendimento.</li>
          <li>Enviar novidades e ofertas, apenas se você se inscrever.</li>
          <li>Cumprir obrigações legais.</li>
        </ul>
        <h2>Seus direitos</h2>
        <p>
          Você pode pedir acesso, correção ou exclusão dos seus dados e cancelar a newsletter a qualquer momento. Basta
          falar com a gente pela página de <Link to="/contato">contato</Link>.
        </p>
      </Prose>
    </section>
  );
}
