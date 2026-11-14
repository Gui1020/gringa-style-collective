import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/brand/gringastore-logo-full.png.asset.json";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <img
          src={logoAsset.url}
          alt="Gringastore — as melhores marcas dos EUA"
          width={1150}
          height={585}
          loading="lazy"
          className="mx-auto w-full max-w-md mix-blend-lighten"
        />
        <div className="mt-10 flex flex-col justify-between gap-6 text-sm text-muted-foreground md:flex-row">
          <p>As melhores marcas dos EUA em roupas e calçados.</p>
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
