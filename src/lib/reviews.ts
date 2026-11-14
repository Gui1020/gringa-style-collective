import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Review {
  id: string;
  user_id: string;
  product_handle: string;
  product_title: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export const productReviewsQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ["reviews", "product", handle],
    queryFn: async (): Promise<Review[]> => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_handle", handle)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

export const latestReviewsQueryOptions = () =>
  queryOptions({
    queryKey: ["reviews", "latest"],
    queryFn: async (): Promise<Review[]> => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .gte("rating", 4)
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

export function averageRating(reviews: Pick<Review, "rating">[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}
