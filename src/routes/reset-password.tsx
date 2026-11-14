import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/store/Field";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nova senha — Gringastore" },
      { name: "description", content: "Defina uma nova senha para sua conta Gringastore." },
      { property: "og:title", content: "Nova senha — Gringastore" },
      { property: "og:description", content: "Defina uma nova senha." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    supabase.auth.getSession().then(({ data: s }) => {
      if (s.session && isRecovery) setReady(true);
      else if (s.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = z
      .string()
      .min(8, "A senha precisa de pelo menos 8 caracteres")
      .max(72)
      .safeParse(new FormData(e.currentTarget).get("password"));
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    setError(undefined);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data });
    setBusy(false);
    if (error) return toast.error("Não foi possível trocar a senha.", { position: "top-center" });
    toast.success("Senha atualizada!", { position: "top-center" });
    navigate({ to: "/conta", replace: true });
  };

  return (
    <section className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl uppercase">Nova senha</h1>
      {!ready ? (
        <p className="mt-6 text-muted-foreground">
          Abra esta página pelo link enviado ao seu e-mail para definir a nova senha.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
          <Field label="Nova senha" name="password" type="password" autoComplete="new-password" error={error} />
          <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : "Salvar nova senha"}
          </Button>
        </form>
      )}
    </section>
  );
}
