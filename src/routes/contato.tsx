import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Loader2, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/store/Field";
import { PageHeader } from "@/components/store/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { fieldErrors } from "@/lib/form";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Gringastore" },
      { name: "description", content: "Fale com a Gringastore pelo WhatsApp ou envie uma mensagem pelo formulário." },
      { property: "og:title", content: "Contato — Gringastore" },
      { property: "og:description", content: "Fale com a Gringastore pelo WhatsApp ou formulário." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  subject: z.string().trim().min(2, "Informe o assunto").max(150),
  message: z.string().trim().min(10, "Escreva pelo menos 10 caracteres").max(2000),
});

function Contact() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = schema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert(parsed.data);
    setBusy(false);
    if (error) return toast.error("Não foi possível enviar. Tente pelo WhatsApp.", { position: "top-center" });
    setSent(true);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Atendimento" title="Fale com a gente" />
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 border border-border bg-card p-6 transition-colors hover:border-primary">
            <MessageCircle className="h-8 w-8 text-whatsapp" />
            <div>
              <p className="font-semibold">WhatsApp</p>
              <p className="text-sm text-muted-foreground">{WHATSAPP_DISPLAY} — resposta mais rápida</p>
            </div>
          </a>
          <div className="flex items-center gap-4 border border-border bg-card p-6">
            <Mail className="h-8 w-8 text-primary" />
            <div>
              <p className="font-semibold">Formulário</p>
              <p className="text-sm text-muted-foreground">Respondemos pelo e-mail que você informar.</p>
            </div>
          </div>
        </div>
        {sent ? (
          <div className="border border-border bg-card p-8">
            <h2 className="font-display text-3xl uppercase">Mensagem enviada!</h2>
            <p className="mt-2 text-muted-foreground">Obrigado pelo contato. Vamos responder o quanto antes.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" name="name" autoComplete="name" error={errors["name"]} />
              <Field label="E-mail" name="email" type="email" autoComplete="email" error={errors["email"]} />
            </div>
            <Field label="Assunto" name="subject" error={errors["subject"]} />
            <div className="space-y-1.5">
              <Label htmlFor="message">Mensagem</Label>
              <Textarea id="message" name="message" rows={6} maxLength={2000} aria-invalid={!!errors["message"]} />
              {errors["message"] && <p className="text-sm text-destructive">{errors["message"]}</p>}
            </div>
            <Button type="submit" variant="hero" size="xl" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : "Enviar mensagem"}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
