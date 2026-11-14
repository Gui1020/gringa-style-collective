import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountNav } from "@/components/store/AccountNav";
import { PageHeader } from "@/components/store/PageHeader";
import { whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/pedidos")({
  head: () => ({
    meta: [
      { title: "Meus pedidos — Gringastore" },
      { name: "description", content: "Acompanhe seus pedidos na Gringastore." },
      { property: "og:title", content: "Meus pedidos — Gringastore" },
      { property: "og:description", content: "Acompanhe seus pedidos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { user } = Route.useRouteContext();
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Minha conta" title="Meus pedidos" />
      <AccountNav />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border border-border bg-card p-6">
          <Package className="h-6 w-6 text-primary" />
          <h2 className="mt-4 font-semibold">Confirmação por e-mail</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cada compra gera um e-mail de confirmação para <strong className="text-foreground">{user.email}</strong> com
            o número do pedido e um link para acompanhar o status em tempo real.
          </p>
        </div>
        <div className="border border-border bg-card p-6">
          <Truck className="h-6 w-6 text-primary" />
          <h2 className="mt-4 font-semibold">Rastreamento</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Quando o pedido for enviado, você recebe o código de rastreio por e-mail.
          </p>
          <Button asChild variant="frame" size="sm" className="mt-4">
            <Link to="/rastreio">Acompanhar pedido</Link>
          </Button>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4 border border-dashed border-border p-6">
        <p className="flex-1 text-sm text-muted-foreground">
          A lista completa dos seus pedidos dentro do site estará disponível em breve. Precisa de algo agora?
        </p>
        <Button asChild variant="hero" size="lg">
          <a href={whatsappLink("Olá! Quero saber sobre meu pedido na Gringastore.")} target="_blank" rel="noopener noreferrer">
            <MessageCircle /> Falar no WhatsApp
          </a>
        </Button>
      </div>
    </section>
  );
}
