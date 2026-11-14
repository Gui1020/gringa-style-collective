import { createFileRoute, Link } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHeader } from "@/components/store/PageHeader";
import { whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Perguntas frequentes — Gringastore" },
      { name: "description", content: "Dúvidas sobre pagamento, frete, trocas e pedidos na Gringastore." },
      { property: "og:title", content: "Perguntas frequentes — Gringastore" },
      { property: "og:description", content: "Pagamento, frete, trocas e pedidos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Faq,
});

const faqs = [
  { q: "Os produtos são originais?", a: "Sim. Trabalhamos apenas com produtos originais das marcas que vendemos." },
  { q: "Quais as formas de pagamento?", a: "As formas disponíveis aparecem na finalização da compra, que acontece em ambiente seguro. Os dados do seu cartão não passam pela loja." },
  { q: "Como calculo o frete e o prazo?", a: "Na finalização da compra, informe seu CEP para ver as opções de entrega, valores e prazos." },
  { q: "Como acompanho meu pedido?", a: "Depois da compra você recebe um e-mail com o número do pedido e um link de acompanhamento. Quando o pedido é enviado, chega também o código de rastreio." },
  { q: "Posso trocar ou devolver?", a: "Sim. Você tem até 7 dias após o recebimento para desistir da compra, conforme o Código de Defesa do Consumidor. Veja os detalhes na política de trocas." },
  { q: "Como uso um cupom de desconto?", a: "No carrinho, digite o código no campo “Cupom de desconto” e clique em Aplicar. O desconto aparece no total na hora." },
  { q: "Preciso ter conta para comprar?", a: "Não é obrigatório, mas com uma conta você salva favoritos e endereços." },
];

function Faq() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Ajuda" title="Perguntas frequentes" />
      <Accordion type="single" collapsible className="border-t border-border">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`} className="border-border">
            <AccordionTrigger className="py-5 text-left text-base font-semibold hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="pb-5 text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-10 text-muted-foreground">
        Não achou sua resposta?{" "}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-primary underline">Chame no WhatsApp</a> ou{" "}
        <Link to="/contato" className="text-primary underline">envie uma mensagem</Link>.
      </p>
    </section>
  );
}
