import type { ShopifyProduct } from "@/lib/shopify";
import logoAsset from "@/assets/brand/gringastore-logo-full.png.asset.json";

/**
 * Public origin of the store. Change this one line when a custom domain is
 * connected, so every canonical URL and structured-data entry follows it.
 */
export const SITE_URL = "https://gringa-style-collective.lovable.app";

export const SITE_NAME = "Gringastore";
export const SITE_TAGLINE = "As melhores marcas dos EUA";
export const SITE_DESCRIPTION =
  "Gringastore: roupas e calçados originais das melhores marcas dos EUA — Nike, Adidas, Levi's, Tommy e mais.";
export const WHATSAPP_PHONE = "+5561991674006";

/** Absolute public URL for an app path. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

/** <link rel="canonical"> for a route. */
export function canonicalLink(path = "/") {
  return { rel: "canonical", href: absoluteUrl(path) };
}

/** og:url + canonical pair for a route's head(). */
export function canonicalMeta(path = "/") {
  const url = absoluteUrl(path);
  return { link: canonicalLink(path), ogUrl: { property: "og:url", content: url } };
}

/**
 * JSON-LD script asset for head(). `<` is escaped so a product description
 * coming from Shopify can never close the script tag early.
 */
export function jsonLdScript(data: unknown) {
  return {
    type: "application/ld+json",
    children: JSON.stringify(data).replace(/</g, "\\u003c"),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl(logoAsset.url),
    image: absoluteUrl(logoAsset.url),
    description: SITE_DESCRIPTION,
    slogan: SITE_TAGLINE,
    areaServed: { "@type": "Country", name: "Brasil" },
    currenciesAccepted: "BRL",
    paymentAccepted: "PIX, Cartão de crédito, Boleto bancário",
    telephone: WHATSAPP_PHONE,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: WHATSAPP_PHONE,
      contactType: "customer support",
      availableLanguage: ["Portuguese"],
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "pt-BR",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/loja?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface ProductRatingInput {
  rating: number;
}

/**
 * schema.org/Product for a Shopify product. Offers come from the real variants,
 * so availability and price match what the Storefront API returns.
 */
export function productJsonLd({
  product,
  path,
  reviews = [],
}: {
  product: ShopifyProduct;
  path: string;
  reviews?: ProductRatingInput[];
}) {
  const { node } = product;
  const url = absoluteUrl(path);

  const offers = node.variants.edges.map(({ node: variant }) => ({
    "@type": "Offer",
    url,
    name: variant.title ? `${node.title} ${variant.title}` : node.title,
    priceCurrency: variant.price.currencyCode,
    price: parseFloat(variant.price.amount).toFixed(2),
    availability: variant.availableForSale
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
  }));

  const single = offers.length === 1 ? offers[0] : undefined;
  const currency = node.priceRange.minVariantPrice.currencyCode || "BRL";
  const amounts = node.variants.edges
    .map((v) => parseFloat(v.node.price.amount))
    .filter((n) => Number.isFinite(n));
  const aggregate = {
    "@type": "AggregateOffer",
    priceCurrency: currency,
    offerCount: offers.length,
    lowPrice: amounts.length ? Math.min(...amounts).toFixed(2) : "0.00",
    highPrice: amounts.length ? Math.max(...amounts).toFixed(2) : "0.00",
    offers,
  };

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: node.title,
    description: node.description?.trim() || `${node.title} — ${SITE_TAGLINE}`,
    image: node.images.edges.map((e) => e.node.url).filter(Boolean),
    sku: node.handle,
    category: node.productType || undefined,
    brand: { "@type": "Brand", name: node.vendor || SITE_NAME },
    url,
    offers: single ?? aggregate,
  };

  if (reviews.length > 0) {
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    data["aggregateRating"] = {
      "@type": "AggregateRating",
      ratingValue: (Math.round((total / reviews.length) * 10) / 10).toFixed(1),
      reviewCount: reviews.length,
      bestRating: "5",
      worstRating: "1",
    };
  }

  return data;
}
