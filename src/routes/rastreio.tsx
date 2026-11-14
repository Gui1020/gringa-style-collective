import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, MessageCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/store/Field";
import { PageHeader } from "@/components/store/PageHeader";
import { whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/rastreio")({
  head: () => ({
    meta: [
      { title: "Acompanhar pedido — Gringastore" },
      { name: "description", content: "Acompanhe o status e a entrega do seu pedido Gringastore." },
      { property: "og:title", content: "Acompanhar pedido — Gringastore" },
      { property: "og:description", content: "Acompanhe o status e a entrega do seu pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tracking,
});

function Tracking() {
  const [error, setError] = useState<string>();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const order = String(new FormData(e.currentTarget).get("order") ?? "").trim().replace(/[^\w#-]/g, "").slice(0, 20);
    if (!order) return setError("Informe o número do pedido");
    setError(undefined);
    window.open(whatsappLink(`Olá! Quero acompanhar meu pedido ${order}.`), "_blank", "noopener");
  };
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Ajuda" title="Acompanhar pedido" />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Mail, title: "1. E-mail de confirmação", text: "Após a compra, você recebe o número do pedido e um link para ver o status." },
          { icon: Package, title: "2. Pedido enviado", text: "Quando sair para entrega, enviamos o código de rastreio por e-mail." },
          { icon: MessageCircle, title: "3. Precisa de ajuda?", text: "Informe o número do pedido abaixo e fale com a gente no WhatsApp." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="border border-border bg-card p-6">
            <Icon className="h-6 w-6 text-primary" />
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <form onSubmit={onSubmit} className="mt-10 flex max-w-xl flex-col gap-4 sm:flex-row sm:items-end" noValidate>
        <div className="flex-1">
          <Field label="Número do pedido" name="order" placeholder="#1001" error={error} />
        </div>
        <Button type="submit" variant="hero" size="lg" className="h-11">
          Falar no WhatsApp
        </Button>
      </form>
    </section>
  );
}
