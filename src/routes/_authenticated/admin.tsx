import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  ExternalLink,
  Image as ImageIcon,
  Package,
  Percent,
  ShoppingBag,
  Trash2,
  Users,
  Warehouse,
  CreditCard,
} from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/store/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { SHOPIFY_ADMIN_URL } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    return { isAdmin: data === true };
  },
  head: () => ({
    meta: [
      { title: "Painel — Gringastore" },
      { name: "description", content: "Painel administrativo da Gringastore." },
      { property: "og:title", content: "Painel — Gringastore" },
      { property: "og:description", content: "Painel administrativo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const shopifyLinks = [
  { label: "Pedidos", path: "/orders", icon: ShoppingBag },
  { label: "Produtos", path: "/products", icon: Package },
  { label: "Estoque", path: "/products/inventory", icon: Warehouse },
  { label: "Clientes", path: "/customers", icon: Users },
  { label: "Cupons e promoções", path: "/discounts", icon: Percent },
  { label: "Pagamentos", path: "/settings/payments", icon: CreditCard },
  { label: "Relatórios de vendas", path: "/analytics", icon: BarChart3 },
  { label: "Arquivos e banners", path: "/content/files", icon: ImageIcon },
];

function AdminPage() {
  const { isAdmin } = Route.useRouteContext();
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-5xl uppercase">Acesso restrito</h1>
        <p className="mt-4 text-muted-foreground">Esta área é apenas para a administração da loja.</p>
        <Button asChild variant="hero" size="lg" className="mt-8">
          <Link to="/">Voltar para a loja</Link>
        </Button>
      </section>
    );
  }
  return <AdminDashboard />;
}

function AdminDashboard() {
  const queryClient = useQueryClient();
  const subscribers = useQuery({
    queryKey: ["account", "admin", "subscribers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const messages = useQuery({
    queryKey: ["account", "admin", "messages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const reviews = useQuery({
    queryKey: ["account", "admin", "reviews"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const removeReview = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Avaliação removida", { position: "top-center" });
      queryClient.invalidateQueries({ queryKey: ["account", "admin", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });

  const exportCsv = () => {
    const rows = ["email,data", ...(subscribers.data ?? []).map((s) => `${s.email},${s.created_at}`)];
    const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter-gringastore.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Administração" title="Painel da loja">
        Vendas, pedidos, estoque, cupons, pagamentos e relatórios ficam no painel da Shopify. Aqui você
        acompanha newsletter, mensagens de contato e avaliações do site.
      </PageHeader>

      <Button asChild variant="frame" className="mb-6">
        <Link to="/configuracoes">Configuração e publicação</Link>
      </Button>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {shopifyLinks.map(({ label, path, icon: Icon }) => (
          <a
            key={label}
            href={`${SHOPIFY_ADMIN_URL}${path}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 border border-border bg-card p-4 transition-colors hover:border-primary"
          >
            <Icon className="h-5 w-5 text-primary" />
            <span className="flex-1 text-sm font-semibold">{label}</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
          </a>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Inscritos na newsletter" value={subscribers.data?.length} />
        <Stat label="Mensagens de contato" value={messages.data?.length} />
        <Stat label="Avaliações" value={reviews.data?.length} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <Panel title="Mensagens de contato">
          {messages.data?.length === 0 && <Empty>Nenhuma mensagem ainda.</Empty>}
          {messages.data?.map((m) => (
            <li key={m.id} className="border-b border-border py-4 text-sm last:border-0">
              <p className="font-semibold">{m.subject}</p>
              <p className="text-muted-foreground">
                {m.name} · <a className="hover:text-primary" href={`mailto:${m.email}`}>{m.email}</a> ·{" "}
                {new Date(m.created_at).toLocaleDateString("pt-BR")}
              </p>
              <p className="mt-2 whitespace-pre-line">{m.message}</p>
            </li>
          ))}
        </Panel>

        <Panel
          title="Newsletter"
          action={
            (subscribers.data?.length ?? 0) > 0 && (
              <Button variant="frame" size="sm" onClick={exportCsv}>Exportar CSV</Button>
            )
          }
        >
          {subscribers.data?.length === 0 && <Empty>Nenhum inscrito ainda.</Empty>}
          {subscribers.data?.map((s) => (
            <li key={s.id} className="flex justify-between border-b border-border py-3 text-sm last:border-0">
              <span>{s.email}</span>
              <span className="text-muted-foreground">{new Date(s.created_at).toLocaleDateString("pt-BR")}</span>
            </li>
          ))}
        </Panel>

        <Panel title="Avaliações de clientes">
          {reviews.data?.length === 0 && <Empty>Nenhuma avaliação ainda.</Empty>}
          {reviews.data?.map((r) => (
            <li key={r.id} className="flex gap-3 border-b border-border py-4 text-sm last:border-0">
              <div className="flex-1">
                <p className="font-semibold">
                  {r.product_title} · <span className="text-primary">{"★".repeat(r.rating)}</span>
                </p>
                <p className="text-muted-foreground">{r.author_name}</p>
                <p className="mt-1">{r.comment}</p>
              </div>
              <button type="button" aria-label="Remover avaliação" onClick={() => removeReview.mutate(r.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </Panel>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value?: number | undefined }) {
  return (
    <div className="border border-border bg-card p-5">
      <p className="font-display text-4xl">{value ?? "—"}</p>
      <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-2xl uppercase">{title}</h2>
        {action}
      </div>
      <ul className="max-h-[480px] overflow-y-auto border border-border px-4">{children}</ul>
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <li className="py-6 text-sm text-muted-foreground">{children}</li>;
}


