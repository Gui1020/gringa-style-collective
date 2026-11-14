import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function Newsletter({ compact = false }: { compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const parsed = z.string().trim().toLowerCase().email().max(255).safeParse(new FormData(form).get("email"));
    if (!parsed.success) {
      toast.error("Digite um e-mail válido.", { position: "top-center" });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data });
    setBusy(false);
    if (error && error.code !== "23505") {
      toast.error("Não foi possível inscrever. Tente novamente.", { position: "top-center" });
      return;
    }
    setDone(true);
    form.reset();
    toast.success(error ? "Você já está inscrito!" : "Inscrição confirmada!", { position: "top-center" });
  };

  if (done && !compact) {
    return <p className="text-lg">Pronto! Você vai receber nossas novidades e ofertas por e-mail.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-lg gap-2" noValidate>
      <label htmlFor={compact ? "newsletter-footer" : "newsletter"} className="sr-only">
        Seu e-mail
      </label>
      <Input
        id={compact ? "newsletter-footer" : "newsletter"}
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Seu melhor e-mail"
        className="h-12 rounded-none border-border bg-background"
      />
      <Button type="submit" variant="hero" className="h-12 px-6" disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : "Assinar"}
      </Button>
    </form>
  );
}
