import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const key = ["account", "favorites", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("favorites")
        .select("product_handle")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((f) => f.product_handle);
    },
  });

  const handles = query.data ?? [];

  const mutation = useMutation({
    mutationFn: async (handle: string) => {
      if (!user) throw new Error("not-signed-in");
      if (handles.includes(handle)) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("product_handle", handle);
        if (error) throw error;
        return { handle, added: false };
      }
      const { error } = await supabase
        .from("favorites")
        .insert({ user_id: user.id, product_handle: handle });
      if (error) throw error;
      return { handle, added: true };
    },
    onSuccess: ({ added }) => {
      queryClient.invalidateQueries({ queryKey: key });
      toast.success(added ? "Salvo nos favoritos" : "Removido dos favoritos", { position: "top-center" });
    },
    onError: () => toast.error("Não foi possível atualizar os favoritos", { position: "top-center" }),
  });

  const toggle = (handle: string) => {
    if (!user) {
      toast("Entre na sua conta para salvar favoritos", {
        position: "top-center",
        action: { label: "Entrar", onClick: () => navigate({ to: "/auth" }) },
      });
      return;
    }
    mutation.mutate(handle);
  };

  return {
    handles,
    isFavorite: (handle: string) => handles.includes(handle),
    toggle,
    isLoading: query.isLoading,
    pending: mutation.isPending,
  };
}
