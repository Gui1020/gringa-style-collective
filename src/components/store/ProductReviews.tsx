import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { averageRating, productReviewsQueryOptions } from "@/lib/reviews";
import { cn } from "@/lib/utils";
import { Stars } from "./Stars";

export function ProductReviews({ handle, title }: { handle: string; title: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: reviews = [], isLoading } = useQuery(productReviewsQueryOptions(handle));
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const mine = user ? reviews.find((r) => r.user_id === user.id) : undefined;
  const avg = averageRating(reviews);

  const submit = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("auth");
      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
      const name = profile?.full_name?.trim() || user.email?.split("@")[0] || "Cliente";
      // Show first name + initial only, to protect customer privacy.
      const [first = "Cliente", ...rest] = name.split(" ");
      const last = rest[rest.length - 1];
      const author = last ? `${first} ${last[0]}.` : first;
      const { error } = await supabase.from("reviews").insert({
        user_id: user.id,
        product_handle: handle,
        product_title: title,
        author_name: author,
        rating,
        comment: comment.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Obrigado pela sua avaliação!", { position: "top-center" });
      setRating(0);
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () => toast.error("Não foi possível enviar a avaliação.", { position: "top-center" }),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      toast.error("Escolha de 1 a 5 estrelas.", { position: "top-center" });
      return;
    }
    if (comment.trim().length < 5) {
      toast.error("Escreva um comentário um pouco maior.", { position: "top-center" });
      return;
    }
    submit.mutate();
  };

  return (
    <section className="mt-20 border-t border-border pt-12" id="avaliacoes">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-4xl uppercase">Avaliações</h2>
          <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
            <Stars value={avg} size="md" />
            {reviews.length > 0 ? (
              <span>
                {avg.toFixed(1)} · {reviews.length} {reviews.length === 1 ? "avaliação" : "avaliações"}
              </span>
            ) : (
              <span>Ainda não há avaliações</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <ul className="space-y-6">
          {isLoading && <Loader2 className="animate-spin" />}
          {!isLoading && reviews.length === 0 && (
            <li className="border border-dashed border-border p-6 text-sm text-muted-foreground">
              Seja o primeiro a avaliar este produto.
            </li>
          )}
          {reviews.map((r) => (
            <li key={r.id} className="border-b border-border pb-6">
              <div className="flex items-center gap-3">
                <Stars value={r.rating} />
                <span className="text-sm font-semibold">{r.author_name}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
            </li>
          ))}
        </ul>

        <div className="border border-border bg-card p-6">
          {!user ? (
            <>
              <p className="font-semibold">Comprou este produto?</p>
              <p className="mt-1 text-sm text-muted-foreground">Entre na sua conta para deixar sua avaliação.</p>
              <Button asChild variant="frame" size="sm" className="mt-4">
                <Link to="/auth" search={{ redirect: `/product/${handle}` }}>Entrar</Link>
              </Button>
            </>
          ) : mine ? (
            <p className="text-sm text-muted-foreground">Você já avaliou este produto. Obrigado!</p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <p className="font-semibold">Avaliar este produto</p>
              <div className="flex gap-1" role="radiogroup" aria-label="Nota">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={rating === i}
                    aria-label={`${i} estrela${i > 1 ? "s" : ""}`}
                    onClick={() => setRating(i)}
                  >
                    <Star className={cn("h-7 w-7", i <= rating ? "fill-primary text-primary" : "text-muted-foreground/50")} />
                  </button>
                ))}
              </div>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
                rows={4}
                placeholder="Conte o que achou do produto"
              />
              <Button type="submit" variant="hero" size="lg" disabled={submit.isPending}>
                {submit.isPending ? <Loader2 className="animate-spin" /> : "Enviar avaliação"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
