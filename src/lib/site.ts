/** Store-wide contact details and links. */
export const WHATSAPP_NUMBER = "5561991674006";
export const WHATSAPP_DISPLAY = "+55 (61) 99167-4006";
export const SHOPIFY_ADMIN_URL = "https://admin.shopify.com/store/gringa-style-store-dz7yi-kwg1tdju";

export function whatsappLink(message = "Olá! Vim pelo site da Gringastore.") {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
