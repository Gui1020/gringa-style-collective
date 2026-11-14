import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Loader2, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/store/Field";
import { AccountNav } from "@/components/store/AccountNav";
import { PageHeader } from "@/components/store/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { fieldErrors } from "@/lib/form";

export const Route = createFileRoute("/_authenticated/conta")({
  head: () => ({
    meta: [
      { title: "Minha conta — Gringastore" },
      { name: "description", content: "Seus dados e endereços de entrega na Gringastore." },
      { property: "og:title", content: "Minha conta — Gringastore" },
      { property: "og:description", content: "Seus dados e endereços de entrega." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Informe seu nome").max(100),
  phone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[\d\s()+-]*$/, "Telefone inválido")
    .optional()
    .or(z.literal("")),
});

const addressSchema = z.object({
  label: z.string().trim().min(1).max(30),
  recipient: z.string().trim().min(2, "Informe quem recebe").max(100),
  cep: z.string().trim().regex(/^\d{5}-?\d{3}$/, "CEP inválido"),
  street: z.string().trim().min(2, "Informe a rua").max(150),
  number: z.string().trim().min(1, "Informe o número").max(10),
  complement: z.string().trim().max(60).optional().or(z.literal("")),
  district: z.string().trim().min(2, "Informe o bairro").max(80),
  city: z.string().trim().min(2, "Informe a cidade").max(80),
  state: z.string().trim().length(2, "UF com 2 letras"),
});

function AccountPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();

  const profile = useQuery({
    queryKey: ["account", "profile", user.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const addresses = useQuery({
    queryKey: ["account", "addresses", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .order("is_default", { ascending: false })
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const saveProfile = useMutation({
    mutationFn: async (values: z.infer<typeof profileSchema>) => {
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: user.id, full_name: values.full_name, phone: values.phone || null });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Dados salvos", { position: "top-center" });
      queryClient.invalidateQueries({ queryKey: ["account", "profile"] });
    },
    onError: () => toast.error("Não foi possível salvar", { position: "top-center" }),
  });

  const onProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setProfileErrors(fieldErrors(parsed.error));
    setProfileErrors({});
    saveProfile.mutate(parsed.data);
  };

  const [showForm, setShowForm] = useState(false);
  const [addrErrors, setAddrErrors] = useState<Record<string, string>>({});
  const [addr, setAddr] = useState({ street: "", district: "", city: "", state: "" });
  const [cepLoading, setCepLoading] = useState(false);

  const lookupCep = async (raw: string) => {
    const cep = raw.replace(/\D/g, "");
    if (cep.length !== 8) return;
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setAddr({ street: data.logradouro ?? "", district: data.bairro ?? "", city: data.localidade ?? "", state: data.uf ?? "" });
      } else {
        toast.error("CEP não encontrado", { position: "top-center" });
      }
    } catch {
      // Lookup is a convenience; the customer can type the address.
    } finally {
      setCepLoading(false);
    }
  };

  const addAddress = useMutation({
    mutationFn: async (values: z.infer<typeof addressSchema>) => {
      const isFirst = (addresses.data?.length ?? 0) === 0;
      const { error } = await supabase.from("addresses").insert({
        ...values,
        complement: values.complement || null,
        state: values.state.toUpperCase(),
        user_id: user.id,
        is_default: isFirst,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Endereço adicionado", { position: "top-center" });
      setShowForm(false);
      setAddr({ street: "", district: "", city: "", state: "" });
      queryClient.invalidateQueries({ queryKey: ["account", "addresses"] });
    },
    onError: () => toast.error("Não foi possível salvar o endereço", { position: "top-center" }),
  });

  const removeAddress = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("addresses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["account", "addresses"] }),
  });

  const makeDefault = useMutation({
    mutationFn: async (id: string) => {
      await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
      const { error } = await supabase.from("addresses").update({ is_default: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["account", "addresses"] }),
  });

  const onAddress = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = addressSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setAddrErrors(fieldErrors(parsed.error));
    setAddrErrors({});
    addAddress.mutate(parsed.data);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <PageHeader kicker="Minha conta" title={profile.data?.full_name?.split(" ")[0] ? `Olá, ${profile.data.full_name.split(" ")[0]}` : "Minha conta"} />
      <AccountNav />

      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="font-display text-2xl uppercase">Meus dados</h2>
          {profile.isLoading ? (
            <Loader2 className="mt-6 animate-spin" />
          ) : (
            <form key={profile.data?.updated_at} onSubmit={onProfile} className="mt-6 space-y-4" noValidate>
              <Field label="Nome completo" name="full_name" defaultValue={profile.data?.full_name ?? ""} error={profileErrors["full_name"]} />
              <Field label="E-mail" name="email" value={user.email ?? ""} disabled readOnly />
              <Field label="Telefone / WhatsApp" name="phone" defaultValue={profile.data?.phone ?? ""} error={profileErrors["phone"]} />
              <Button type="submit" variant="hero" size="lg" disabled={saveProfile.isPending}>
                {saveProfile.isPending ? <Loader2 className="animate-spin" /> : "Salvar dados"}
              </Button>
            </form>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl uppercase">Endereços de entrega</h2>
            {!showForm && (
              <Button variant="frame" size="sm" onClick={() => setShowForm(true)}>
                <Plus /> Novo
              </Button>
            )}
          </div>

          <ul className="mt-6 space-y-3">
            {addresses.data?.map((a) => (
              <li key={a.id} className="flex items-start gap-3 border border-border bg-card p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">
                    {a.label} {a.is_default && <span className="ml-2 text-xs text-primary">Principal</span>}
                  </p>
                  <p className="text-muted-foreground">
                    {a.recipient} — {a.street}, {a.number}
                    {a.complement ? `, ${a.complement}` : ""} — {a.district}, {a.city}/{a.state} — CEP {a.cep}
                  </p>
                </div>
                {!a.is_default && (
                  <button type="button" aria-label="Tornar principal" onClick={() => makeDefault.mutate(a.id)} className="text-muted-foreground hover:text-primary">
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button type="button" aria-label="Remover endereço" onClick={() => removeAddress.mutate(a.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
            {addresses.data?.length === 0 && !showForm && (
              <li className="border border-dashed border-border p-6 text-sm text-muted-foreground">
                Nenhum endereço salvo ainda.
              </li>
            )}
          </ul>

          {showForm && (
            <form onSubmit={onAddress} className="mt-6 grid grid-cols-6 gap-4 border border-border p-5" noValidate>
              <div className="col-span-3"><Field label="Apelido" name="label" defaultValue="Casa" error={addrErrors["label"]} /></div>
              <div className="col-span-3"><Field label="Quem recebe" name="recipient" defaultValue={profile.data?.full_name ?? ""} error={addrErrors["recipient"]} /></div>
              <div className="col-span-3">
                <Field label={cepLoading ? "CEP (buscando...)" : "CEP"} name="cep" inputMode="numeric" placeholder="00000-000" onBlur={(e) => lookupCep(e.target.value)} error={addrErrors["cep"]} />
              </div>
              <div className="col-span-6"><Field label="Rua" name="street" value={addr.street} onChange={(e) => setAddr({ ...addr, street: e.target.value })} error={addrErrors["street"]} /></div>
              <div className="col-span-2"><Field label="Número" name="number" error={addrErrors["number"]} /></div>
              <div className="col-span-4"><Field label="Complemento" name="complement" error={addrErrors["complement"]} /></div>
              <div className="col-span-6"><Field label="Bairro" name="district" value={addr.district} onChange={(e) => setAddr({ ...addr, district: e.target.value })} error={addrErrors["district"]} /></div>
              <div className="col-span-4"><Field label="Cidade" name="city" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} error={addrErrors["city"]} /></div>
              <div className="col-span-2"><Field label="UF" name="state" maxLength={2} value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} error={addrErrors["state"]} /></div>
              <div className="col-span-6 flex gap-3">
                <Button type="submit" variant="hero" size="lg" disabled={addAddress.isPending}>
                  {addAddress.isPending ? <Loader2 className="animate-spin" /> : "Salvar endereço"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
