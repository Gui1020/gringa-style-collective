import { queryOptions } from "@tanstack/react-query";
import { toast } from "sonner";

export const SHOPIFY_API_VERSION = "2026-10";
export const SHOPIFY_STORE_PERMANENT_DOMAIN = "gringa-style-store-dz7yi-kwg1tdju.myshopify.com";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
// Public Storefront token: read-only catalog access, safe for browser code.
export const SHOPIFY_STOREFRONT_TOKEN = "4d085d0ed47f88f15e9bcb1b030c76ba";

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    vendor: string;
    productType: string;
    tags: string[];
    createdAt: string;
    availableForSale: boolean;
    priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
    compareAtPriceRange: { maxVariantPrice: Money };
    images: { edges: Array<{ node: { url: string; altText: string | null } }> };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: Money;
          compareAtPrice: Money | null;
          availableForSale: boolean;
          image: { url: string; altText: string | null } | null;
          selectedOptions: Array<{ name: string; value: string }>;
        };
      }>;
    };
    options: Array<{ name: string; values: string[] }>;
  };
}

const PRODUCT_FIELDS = `
  id
  title
  description
  handle
  vendor
  productType
  tags
  createdAt
  availableForSale
  priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }
  compareAtPriceRange { maxVariantPrice { amount currencyCode } }
  images(first: 10) { edges { node { url altText } } }
  variants(first: 50) {
    edges {
      node {
        id
        title
        price { amount currencyCode }
        compareAtPrice { amount currencyCode }
        availableForSale
        image { url altText }
        selectedOptions { name value }
      }
    }
  }
  options { name values }
`;

export type ProductSortKey = "CREATED_AT" | "BEST_SELLING" | "PRICE" | "TITLE";

const PRODUCTS_QUERY = `
  query GetProducts($first: Int!, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) {
    products(first: $first, query: $query, sortKey: $sortKey, reverse: $reverse) {
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

const RECOMMENDATIONS_QUERY = `
  query Recs($productId: ID!) {
    productRecommendations(productId: $productId) { ${PRODUCT_FIELDS} }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = `
  query GetProduct($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

export async function storefrontApiRequest(query: string, variables: Record<string, unknown> = {}) {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: pagamento necessário", {
      description: (
        <span>
          O acesso à API da Shopify exige um plano ativo. Acesse{" "}
          <a
            href="https://admin.shopify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            admin.shopify.com
          </a>{" "}
          para atualizar.
        </span>
      ),
    });
    return;
  }

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data = await response.json();
  if (data.errors) {
    throw new Error(
      `Error calling Shopify: ${data.errors.map((e: { message: string }) => e.message).join(", ")}`,
    );
  }
  return data;
}

export interface ProductListOptions {
  first?: number;
  query?: string;
  sortKey?: ProductSortKey;
  reverse?: boolean;
}

export async function fetchProducts({
  first = 50,
  query,
  sortKey = "CREATED_AT",
  reverse = true,
}: ProductListOptions = {}): Promise<ShopifyProduct[]> {
  const data = await storefrontApiRequest(PRODUCTS_QUERY, {
    first,
    query: query ?? null,
    sortKey,
    reverse,
  });
  return data?.data?.products?.edges ?? [];
}

export async function fetchRecommendations(productId: string): Promise<ShopifyProduct[]> {
  const data = await storefrontApiRequest(RECOMMENDATIONS_QUERY, { productId });
  const nodes: ShopifyProduct["node"][] = data?.data?.productRecommendations ?? [];
  return nodes.map((node) => ({ node }));
}

export async function fetchProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  const node = data?.data?.product;
  return node ? { node } : null;
}

export const productsQueryOptions = (opts: ProductListOptions = {}) =>
  queryOptions({
    queryKey: ["shopify", "products", opts],
    queryFn: () => fetchProducts(opts),
    staleTime: 60_000,
  });

export const recommendationsQueryOptions = (productId: string | undefined) =>
  queryOptions({
    queryKey: ["shopify", "recommendations", productId],
    queryFn: () => (productId ? fetchRecommendations(productId) : Promise.resolve([])),
    staleTime: 5 * 60_000,
  });

export const productQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ["shopify", "product", handle],
    queryFn: () => fetchProductByHandle(handle),
    staleTime: 60_000,
  });

export function formatPrice(money: Money) {
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: money.currencyCode }).format(
      parseFloat(money.amount),
    );
  } catch {
    return `${money.currencyCode} ${parseFloat(money.amount).toFixed(2)}`;
  }
}

/** Returns the discount percent when the product is on sale (compare-at price above price). */
export function getDiscountPercent(price: Money, compareAt: Money | null | undefined): number | null {
  if (!compareAt) return null;
  const p = parseFloat(price.amount);
  const c = parseFloat(compareAt.amount);
  if (!(c > p) || p <= 0) return null;
  return Math.round((1 - p / c) * 100);
}

export function isOnSale(product: ShopifyProduct): boolean {
  return product.node.variants.edges.some(
    (v) => getDiscountPercent(v.node.price, v.node.compareAtPrice) !== null,
  );
}

/** Option names Shopify stores may use for size and color. */
const SIZE_NAMES = ["tamanho", "size", "numero", "número"];
const COLOR_NAMES = ["cor", "color", "colour"];

export function getOptionValues(product: ShopifyProduct, kind: "size" | "color"): string[] {
  const names = kind === "size" ? SIZE_NAMES : COLOR_NAMES;
  return product.node.options
    .filter((o) => names.includes(normalize(o.name)))
    .flatMap((o) => o.values);
}

export const normalize = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export type Categoria = "todos" | "roupas" | "calcados";

const SHOE_WORDS = ["calcado", "tenis", "sneaker", "shoe", "bota", "sandalia", "chinelo", "footwear"];

export function getCategoria(product: ShopifyProduct): Exclude<Categoria, "todos"> {
  const text = normalize(`${product.node.productType} ${product.node.title}`);
  return SHOE_WORDS.some((w) => text.includes(w)) ? "calcados" : "roupas";
}

// ---------- Cart (Storefront API) ----------

export interface CartLineInput {
  variantId: string;
  quantity: number;
}

const CART_SUMMARY_FIELDS = `
  id
  totalQuantity
  checkoutUrl
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
  discountCodes { code applicable }
`;

const CART_QUERY = `
  query cart($id: ID!) { cart(id: $id) { ${CART_SUMMARY_FIELDS} } }
`;

const CART_DISCOUNT_MUTATION = `
  mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart { ${CART_SUMMARY_FIELDS} }
      userErrors { field message }
    }
  }
`;

const CART_BUYER_MUTATION = `
  mutation cartBuyerIdentityUpdate($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
      cart { id }
      userErrors { field message }
    }
  }
`;

export interface CartSummary {
  id: string;
  totalQuantity: number;
  checkoutUrl: string;
  cost: { subtotalAmount: Money; totalAmount: Money };
  discountCodes: Array<{ code: string; applicable: boolean }>;
}

export async function updateCartDiscountCodes(
  cartId: string,
  codes: string[],
): Promise<{ cart: CartSummary | null; error?: string }> {
  const data = await storefrontApiRequest(CART_DISCOUNT_MUTATION, { cartId, discountCodes: codes });
  const errors: UserError[] = data?.data?.cartDiscountCodesUpdate?.userErrors ?? [];
  if (errors.length) return { cart: null, error: errors[0]?.message ?? "Erro" };
  return { cart: data?.data?.cartDiscountCodesUpdate?.cart ?? null };
}

/** Prefills the Shopify checkout with the signed-in customer's email. */
export async function setCartBuyerEmail(cartId: string, email: string) {
  await storefrontApiRequest(CART_BUYER_MUTATION, { cartId, buyerIdentity: { email } });
}

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      userErrors { field message }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

type UserError = { field: string[] | null; message: string };

export function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set("channel", "online_store");
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

function isCartNotFoundError(userErrors: UserError[]) {
  return userErrors.some(
    (e) =>
      e.message.toLowerCase().includes("cart not found") ||
      e.message.toLowerCase().includes("does not exist"),
  );
}

export async function fetchCart(cartId: string): Promise<{ cart: CartSummary | null } | null> {
  const data = await storefrontApiRequest(CART_QUERY, { id: cartId });
  if (!data) return null; // API unavailable: keep local cart
  return { cart: data?.data?.cart ?? null };
}

export async function createShopifyCart(
  item: CartLineInput,
): Promise<{ cartId: string; checkoutUrl: string; lineId: string } | null> {
  const data = await storefrontApiRequest(CART_CREATE_MUTATION, {
    input: { lines: [{ quantity: item.quantity, merchandiseId: item.variantId }] },
  });
  if (data?.data?.cartCreate?.userErrors?.length > 0) {
    console.error("Cart creation failed:", data.data.cartCreate.userErrors);
    return null;
  }
  const cart = data?.data?.cartCreate?.cart;
  if (!cart?.checkoutUrl) return null;
  const lineId = cart.lines.edges[0]?.node?.id;
  if (!lineId) return null;
  return { cartId: cart.id, checkoutUrl: formatCheckoutUrl(cart.checkoutUrl), lineId };
}

export async function addLineToShopifyCart(
  cartId: string,
  item: CartLineInput,
): Promise<{ success: boolean; lineId?: string; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [{ quantity: item.quantity, merchandiseId: item.variantId }],
  });
  const userErrors: UserError[] = data?.data?.cartLinesAdd?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Add line failed:", userErrors);
    return { success: false };
  }
  const lines = data?.data?.cartLinesAdd?.cart?.lines?.edges || [];
  const newLine = lines.find(
    (l: { node: { id: string; merchandise: { id: string } } }) =>
      l.node.merchandise.id === item.variantId,
  );
  return { success: true, lineId: newLine?.node?.id };
}

export async function updateShopifyCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_UPDATE_MUTATION, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });
  const userErrors: UserError[] = data?.data?.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Update line failed:", userErrors);
    return { success: false };
  }
  return { success: true };
}

export async function removeLineFromShopifyCart(
  cartId: string,
  lineId: string,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest(CART_LINES_REMOVE_MUTATION, {
    cartId,
    lineIds: [lineId],
  });
  const userErrors: UserError[] = data?.data?.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Remove line failed:", userErrors);
    return { success: false };
  }
  return { success: true };
}
