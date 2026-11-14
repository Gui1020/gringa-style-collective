import { queryOptions } from "@tanstack/react-query";
import { storefrontApiRequest } from "@/lib/shopify";

export interface ConnectionResult {
  shopName: string;
  checkedAt: string;
  sampled: number;
  hasMore: boolean;
  ready: number;
  missingPrice: number;
  missingImages: number;
  unavailable: number;
}

export interface DiagnosticProduct {
  availableForSale: boolean;
  images: { nodes: Array<{ url: string }> };
  variants: { nodes: Array<{ availableForSale: boolean; price: { amount: string } }> };
}

export function summarizeCatalog(products: DiagnosticProduct[]) {
  const priced = (product: DiagnosticProduct) => product.variants.nodes.some(
    (variant) => Number.isFinite(Number(variant.price.amount)) && Number(variant.price.amount) > 0,
  );
  return {
    sampled: products.length,
    ready: products.filter((product) => product.images.nodes.length > 0 && product.availableForSale &&
      product.variants.nodes.some((variant) => variant.availableForSale && Number(variant.price.amount) > 0)).length,
    missingPrice: products.filter((product) => !priced(product)).length,
    missingImages: products.filter((product) => product.images.nodes.length === 0).length,
    unavailable: products.filter((product) => !product.availableForSale).length,
  };
}

export async function checkShopifyConnection(): Promise<ConnectionResult> {
  const response = await storefrontApiRequest(`
    query GringastoreConnection {
      shop { name }
      products(first: 250) {
        pageInfo { hasNextPage }
        nodes {
          availableForSale
          images(first: 1) { nodes { url } }
          variants(first: 100) { nodes { availableForSale price { amount } } }
        }
      }
    }
  `);
  const data = response?.data as {
    shop?: { name: string };
    products?: { nodes: DiagnosticProduct[]; pageInfo: { hasNextPage: boolean } };
  } | undefined;
  if (!data?.shop || !data.products) throw new Error("Não foi possível confirmar a conexão com a Shopify.");
  return {
    shopName: data.shop.name,
    checkedAt: new Date().toISOString(),
    hasMore: data.products.pageInfo.hasNextPage,
    ...summarizeCatalog(data.products.nodes),
  };
}

export const connectionQueryOptions = () => queryOptions({
  queryKey: ["shopify", "connection"],
  queryFn: checkShopifyConnection,
  staleTime: 0,
  retry: false,
  refetchOnWindowFocus: false,
});