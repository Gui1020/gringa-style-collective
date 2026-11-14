import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { signOut } from "@/hooks/useAuth";

const links = [
  { to: "/conta", label: "Minha conta" },
  { to: "/pedidos", label: "Meus pedidos" },
  { to: "/favoritos", label: "Favoritos" },
  { to: "/configuracoes", label: "Configuração da loja" },
] as const;

export function AccountNav() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return (
    <nav className="mb-10 flex flex-wrap items-center gap-2 border-b border-border pb-6">
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          className="border border-border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
          activeProps={{ className: "!border-primary !bg-primary !text-primary-foreground" }}
        >
          {l.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={async () => {
          await signOut(queryClient);
          navigate({ to: "/", replace: true });
        }}
        className="ml-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground hover:text-primary"
      >
        <LogOut className="h-4 w-4" /> Sair
      </button>
    </nav>
  );
}
