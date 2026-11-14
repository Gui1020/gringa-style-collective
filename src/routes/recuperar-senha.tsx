import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/store/Field";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/recuperar-senha")({
  head: () => ({
    meta: [
      { title: "Recuperar senha — Gringastore" },
      { name: "description", content: "Receba um link para criar uma nova senha da sua conta Gringastore." },
      { property: "og:title", content: "Recuperar senha — Gringastore" },
      { property: "og:description", content: "Crie uma nova senha para sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = z.string().trim().email().safeParse(new FormData(e.currentTarget).get("email"));
    if (!parsed.success) return setError("E-mail inválido");
    setError(undefined);
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return toast.error("Não foi possível enviar o e-mail. Tente novamente.", { position: "top-center" });
    setSent(true);
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl uppercase">Recuperar senha</h1>
      {sent ? (
        <p className="mt-6 text-muted-foreground">
          Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
          <Field label="E-mail da conta" name="email" type="email" autoComplete="email" error={error} />
          <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : "Enviar link"}
          </Button>
        </form>
      )}
      <Link to="/auth" className="mt-6 block text-sm text-muted-foreground hover:text-primary">
        Voltar para entrar
      </Link>
    </section>
  );
}
