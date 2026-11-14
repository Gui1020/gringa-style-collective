import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="font-display text-[18vw] uppercase leading-none tracking-tight text-outline md:text-[11rem]">
          Gringastore
        </p>
        <div className="mt-10 flex flex-col justify-between gap-6 text-sm text-muted-foreground md:flex-row">
          <p>Multimarcas de roupas e calçados. Estilo sem fronteiras.</p>
          <div className="flex gap-6">
            <Link to="/loja" search={{ categoria: "roupas" }} className="hover:text-primary">
              Roupas
            </Link>
            <Link to="/loja" search={{ categoria: "calcados" }} className="hover:text-primary">
              Calçados
            </Link>
          </div>
          <p>© {new Date().getFullYear()} Gringastore</p>
        </div>
      </div>
    </footer>
  );
}
