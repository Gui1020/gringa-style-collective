import { Link } from "@tanstack/react-router";
import { MessageCircle, ShieldCheck } from "lucide-react";
import logoAsset from "@/assets/brand/gringastore-logo-full.png.asset.json";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/site";
import { Newsletter } from "./Newsletter";

const linkCls = "text-sm text-muted-foreground transition-colors hover:text-primary";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <img
              src={logoAsset.url}
              alt="Gringastore — as melhores marcas dos EUA"
              width={1150}
              height={585}
              loading="lazy"
              className="w-full max-w-xs mix-blend-lighten"
            />
            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em]">Receba novidades e ofertas</p>
            <div className="mt-3">
              <Newsletter compact />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">Loja</p>
              <Link to="/loja" search={{ ordem: "lancamentos" }} className={`block ${linkCls}`}>Lançamentos</Link>
              <Link to="/loja" search={{ categoria: "roupas" }} className={`block ${linkCls}`}>Roupas</Link>
              <Link to="/loja" search={{ categoria: "calcados" }} className={`block ${linkCls}`}>Calçados</Link>
              <Link to="/loja" search={{ oferta: true }} className={`block ${linkCls}`}>Ofertas</Link>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">Ajuda</p>
              <Link to="/faq" className={`block ${linkCls}`}>Perguntas frequentes</Link>
              <Link to="/rastreio" className={`block ${linkCls}`}>Acompanhar pedido</Link>
              <Link to="/trocas" className={`block ${linkCls}`}>Trocas e devoluções</Link>
              <Link to="/contato" className={`block ${linkCls}`}>Contato</Link>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">Institucional</p>
              <Link to="/sobre" className={`block ${linkCls}`}>Sobre nós</Link>
              <Link to="/privacidade" className={`block ${linkCls}`}>Privacidade</Link>
              <Link to="/termos" className={`block ${linkCls}`}>Termos de uso</Link>
              <Link to="/conta" className={`block ${linkCls}`}>Minha conta</Link>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]">Atendimento</p>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 ${linkCls}`}>
                <MessageCircle className="h-4 w-4" /> {WHATSAPP_DISPLAY}
              </a>
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Pagamento 100% seguro, processado pela Shopify
              </p>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} Gringastore. Todos os direitos reservados.</p>
          <p>As melhores marcas dos EUA em roupas e calçados.</p>
        </div>
      </div>
    </footer>
  );
}
