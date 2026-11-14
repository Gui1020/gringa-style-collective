import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, CircleAlert, ExternalLink, RefreshCw, Settings2, Store, Globe } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AccountNav } from "@/components/store/AccountNav";
import { PageHeader } from "@/components/store/PageHeader";
import { checkShopifyConnection } from "@/lib/shopify-connection";
import { SHOPIFY_ADMIN_URL } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsOptions()),
  head: () => ({ meta: [
    { title: "Configuração da loja — Gringastore" },
    { name: "description", content: "Conexão Shopify e publicação da Gringastore." },
    { property: "og:title", content: "Configuração da loja — Gringastore" },
    { property: "og:description", content: "Verificação da conexão Shopify e preparação da publicação da Gringastore." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: SettingsPage,
});

// Connection failures stay inside this page rather than replacing the account layout.
const settingsOptions = () => queryOptions({
  queryKey: ["shopify", "settings-status"],
  staleTime: 0,
  retry: false,
  refetchOnWindowFocus: false,
  queryFn: async () => {
    try { return { result: await checkShopifyConnection(), error: false }; }
    catch { return { result: null, error: true }; }
  },
});

function SettingsPage() {
  const { data, refetch, isFetching } = useSuspenseQuery(settingsOptions());
  const [publicationOpen, setPublicationOpen] = useState(false);
  const result = data.result;
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <AccountNav />
      <PageHeader kicker="Gringastore" title="Configuração da loja" />
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-3" role="status" aria-live="polite">
          {result ? <CheckCircle2 className="h-6 w-6 text-primary" /> : <CircleAlert className="h-6 w-6 text-destructive" />}
          <div>
            <p className="font-semibold">{result ? "Shopify conectada" : "Conexão não confirmada"}</p>
            <p className="text-sm text-muted-foreground">{result ? `Última verificação: ${new Date(result.checkedAt).toLocaleString("pt-BR")}` : "Não foi possível consultar a loja. Tente novamente."}</p>
          </div>
        </div>
        <Button variant="frame" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={isFetching ? "animate-spin motion-reduce:animate-none" : ""} />
          {isFetching ? "Verificando…" : "Verificar conexão"}
        </Button>
      </div>
      <div className="grid gap-12 py-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="flex items-center gap-3 font-display text-3xl uppercase"><Store className="h-6 w-6 text-primary" /> Shopify</h2>
          <dl className="mt-6 divide-y divide-border">
            <Detail label="Loja" value={result?.shopName ?? "Não confirmada"} />
            <Detail label="Catálogo consultado" value={result ? `${result.sampled} produtos${result.hasMore ? " (amostra)" : ""}` : "Não verificado"} />
            <Detail label="Com preço, foto e disponibilidade" value={result ? `${result.ready} produtos` : "Não verificado"} />
            <Detail label="Sem preço definido" value={result ? String(result.missingPrice) : "—"} />
            <Detail label="Sem foto" value={result ? String(result.missingImages) : "—"} />
            <Detail label="Indisponíveis para compra" value={result ? String(result.unavailable) : "—"} />
          </dl>
          {result && result.ready === 0 && <p className="mt-5 border-l-2 border-primary pl-4 text-sm text-muted-foreground">A conexão funciona, mas nenhum produto consultado tem preço, foto e disponibilidade para venda.</p>}
          <Button asChild variant="frame" className="mt-6"><a href={`${SHOPIFY_ADMIN_URL}/products`} target="_blank" rel="noopener noreferrer"><ExternalLink /> Produtos na Shopify</a></Button>
        </div>
        <div>
          <h2 className="flex items-center gap-3 font-display text-3xl uppercase"><Settings2 className="h-6 w-6 text-primary" /> Antes de vender</h2>
          <ul className="mt-6 divide-y divide-border">
            <CheckItem title="Catálogo" detail="Confirme fornecedor, preços, tamanhos, estoque e fotos autorizadas." href={`${SHOPIFY_ADMIN_URL}/products`} />
            <CheckItem title="Pagamentos" detail="Ainda não verificados. Confira os meios de pagamento no painel Shopify." href={`${SHOPIFY_ADMIN_URL}/settings/payments`} />
            <CheckItem title="Frete" detail="Ainda não verificado. Confira as regiões atendidas e as taxas de entrega." href={`${SHOPIFY_ADMIN_URL}/settings/shipping`} />
            <CheckItem title="Compra de teste" detail="Pendente. Faça uma compra completa após preparar um produto disponível." />
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-10">
        <h2 className="flex items-center gap-3 font-display text-3xl uppercase"><Globe className="h-6 w-6 text-primary" /> Publicação</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">O visual permanece na Lovable; produtos e checkout continuam na Shopify. A publicação e o domínio são gerenciados no editor Lovable.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="hero" onClick={() => setPublicationOpen((open) => !open)} aria-expanded={publicationOpen} aria-controls="publication-steps">{publicationOpen ? "Ocultar etapas" : "Como publicar"}</Button>
          <Button asChild variant="frame"><Link to="/">Ver a loja</Link></Button>
        </div>
        {publicationOpen && <ol id="publication-steps" className="mt-8 max-w-2xl list-decimal space-y-4 pl-5 text-sm">
          <li>No editor Lovable, clique em <strong>Publish</strong>: no canto superior direito no computador, ou inferior direito da prévia no celular.</li>
          <li>Confirme a publicação e aguarde o resultado no editor. Esta página não publica nem confirma o estado da publicação.</li>
          <li>Para seu domínio, acesse <strong>Project settings → Domains</strong> ou <strong>Publish → Add custom domain</strong> e siga as instruções exibidas. Domínio próprio exige um plano pago da Lovable.</li>
          <li>Abra o endereço publicado e teste catálogo, carrinho e checkout. A conexão confirmada acima não garante que pagamentos e frete estejam prontos.</li>
        </ol>}
      </div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex flex-wrap justify-between gap-2 py-4 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="max-w-full break-words font-semibold">{value}</dd></div>;
}

function CheckItem({ title, detail, href }: { title: string; detail: string; href?: string }) {
  return <li className="py-4"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">{title}</h3>{href && <Button asChild variant="ghost" size="icon"><a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Configurar ${title.toLowerCase()} na Shopify`} title={`Configurar ${title.toLowerCase()} na Shopify`}><ExternalLink /></a></Button>}</div><p className="mt-1 text-sm text-muted-foreground">{detail}</p></li>;
}