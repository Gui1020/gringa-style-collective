import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { safeRedirect } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

type AuthSearch = { modo?: "entrar" | "cadastro"; redirect?: string };

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    modo: search.modo === "cadastro" ? "cadastro" : search.modo === "entrar" ? "entrar" : undefined,
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta — Gringastore" },
      { name: "description", content: "Acesse sua conta Gringastore para ver pedidos, endereços e favoritos." },
      { property: "og:title", content: "Entrar — Gringastore" },
      { property: "og:description", content: "Acesse sua conta Gringastore." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const signInSchema = z.object({
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(1, "Informe a senha"),
});
const signUpSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  password: z.string().min(8, "A senha precisa de pelo menos 8 caracteres").max(72),
});

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const mode = search.modo ?? "entrar";
  const target = safeRedirect(search.redirect);
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!loading && user) navigate({ to: target, replace: true });
  }, [user, loading, navigate, target]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setErrors({});
    if (mode === "entrar") {
      const parsed = signInSchema.safeParse(form);
      if (!parsed.success) return setErrors(flatten(parsed.error));
      setBusy(true);
      const { error } = await supabase.auth.signInWithPassword(parsed.data);
      setBusy(false);
      if (error) {
        toast.error(
          error.message.includes("Email not confirmed")
            ? "Confirme seu e-mail antes de entrar."
            : "E-mail ou senha incorretos.",
          { position: "top-center" },
        );
        return;
      }
      toast.success("Bem-vindo de volta!", { position: "top-center" });
    } else {
      const parsed = signUpSchema.safeParse(form);
      if (!parsed.success) return setErrors(flatten(parsed.error));
      setBusy(true);
      const { error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: parsed.data.name },
        },
      });
      setBusy(false);
      if (error) {
        toast.error(
          error.message.toLowerCase().includes("registered")
            ? "Este e-mail já tem cadastro. Tente entrar."
            : error.message.toLowerCase().includes("password")
              ? "Escolha uma senha mais forte."
              : "Não foi possível criar a conta.",
          { position: "top-center" },
        );
        return;
      }
      setSent(parsed.data.email);
    }
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) toast.error("Não foi possível entrar com o Google.", { position: "top-center" });
  };

  return (
    <section className="mx-auto grid max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl uppercase">{mode === "entrar" ? "Entrar" : "Criar conta"}</h1>
      <p className="mt-2 text-muted-foreground">
        {mode === "entrar"
          ? "Acesse seus pedidos, endereços e favoritos."
          : "Cadastre-se para salvar favoritos e endereços."}
      </p>

      <div className="mt-8 grid grid-cols-2 border border-border">
        {(["entrar", "cadastro"] as const).map((m) => (
          <Link
            key={m}
            to="/auth"
            search={{ modo: m, redirect: search.redirect }}
            className={cn(
              "py-3 text-center text-xs font-semibold uppercase tracking-[0.2em]",
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m === "entrar" ? "Entrar" : "Cadastrar"}
          </Link>
        ))}
      </div>

      {sent ? (
        <div className="mt-8 border border-border bg-card p-6">
          <h2 className="font-semibold">Confirme seu e-mail</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Enviamos um link de confirmação para <strong className="text-foreground">{sent}</strong>.
            Clique nele para ativar sua conta.
          </p>
        </div>
      ) : (
        <>
          <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
            {mode === "cadastro" && (
              <Field label="Nome completo" name="name" autoComplete="name" error={errors.name} />
            )}
            <Field label="E-mail" name="email" type="email" autoComplete="email" error={errors.email} />
            <Field
              label="Senha"
              name="password"
              type="password"
              autoComplete={mode === "entrar" ? "current-password" : "new-password"}
              error={errors.password}
            />
            {mode === "entrar" && (
              <Link to="/recuperar-senha" className="block text-right text-sm text-muted-foreground hover:text-primary">
                Esqueci minha senha
              </Link>
            )}
            <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : mode === "entrar" ? "Entrar" : "Criar conta"}
            </Button>
          </form>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
          </div>
          <button
            type="button"
            onClick={google}
            className="flex h-12 w-full items-center justify-center gap-[10px] rounded-md border border-google-dark-border bg-google-dark px-3 text-sm font-medium text-google-dark-foreground"
          >
            <GoogleLogo />
            Continuar com o Google
          </button>
        </>
      )}
    </section>
  );
}

function flatten(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

export function Field({
  label,
  name,
  error,
  ...props
}: { label: string; name: string; error?: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={!!error} className="h-11" {...props} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
